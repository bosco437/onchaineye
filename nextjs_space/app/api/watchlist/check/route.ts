
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getWalletTransactions, ChainId, CHAIN_CONFIGS } from '@/lib/ethereum';
import { notifyWalletTransaction } from '@/lib/telegram';

// Map Prisma Chain enum to ChainId
function mapEnumToChainId(chain: string): ChainId {
  const mapping: Record<string, ChainId> = {
    ETHEREUM: 'ethereum',
    BASE: 'base',
    ARBITRUM: 'arbitrum',
    BSC: 'bnb',
  };
  return mapping[chain] || 'ethereum';
}

// Determine transaction type based on addresses
function determineTxType(from: string, to: string, walletAddress: string): string {
  const fromLower = from?.toLowerCase();
  const toLower = to?.toLowerCase();
  const wallet = walletAddress.toLowerCase();
  
  if (fromLower === wallet && toLower !== wallet) {
    return 'SEND';
  }
  
  if (toLower === wallet && fromLower !== wallet) {
    return 'RECEIVE';
  }
  
  return 'CONTRACT_INTERACTION';
}

// POST - Check for new transactions on all watchlist wallets
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's Telegram username for notifications
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { telegramUsername: true }
    });
    
    // Get all WALLET type watchlist items for the user
    const watchlistWallets = await prisma.watchlist.findMany({
      where: {
        userId: session.user.id,
        type: 'WALLET',
        alertsEnabled: true,
      },
    });

    if (watchlistWallets.length === 0) {
      return NextResponse.json({ 
        message: 'No wallets in watchlist',
        newAlerts: 0 
      });
    }

    let newAlertsCount = 0;

    // Check each wallet for new transactions
    for (const wallet of watchlistWallets) {
      try {
        const chainId = mapEnumToChainId(wallet.chain);
        
        // Get recent transactions (last 10)
        const transactions = await getWalletTransactions(wallet.address, chainId);
        
        // Get the timestamp of the last checked time or 24 hours ago
        const lastChecked = wallet.lastChecked || new Date(Date.now() - 24 * 60 * 60 * 1000);
        
        // Filter for new transactions
        const newTransactions = transactions.filter((tx: any) => {
          const txTimestamp = new Date(tx.timestamp);
          return txTimestamp > lastChecked;
        });

        // Create alerts for new transactions
        for (const tx of newTransactions) {
          try {
            // Check if alert already exists for this transaction
            const existingAlert = await prisma.transactionAlert.findUnique({
              where: {
                watchlistId_txHash: {
                  watchlistId: wallet.id,
                  txHash: tx.hash,
                },
              },
            });

            if (existingAlert) {
              continue; // Skip if alert already exists
            }

            const txType = determineTxType(tx.from, tx.to, wallet.address);
            const timestamp = new Date(tx.timestamp);

            await prisma.transactionAlert.create({
              data: {
                watchlistId: wallet.id,
                txHash: tx.hash,
                chain: wallet.chain,
                fromAddress: tx.from,
                toAddress: tx.to,
                value: tx.value,
                tokenSymbol: null, // Token transfers not yet supported
                tokenAmount: null,  // Token transfers not yet supported
                txType: txType,
                timestamp: timestamp,
                isRead: false,
              },
            });

            newAlertsCount++;
            
            // Send Telegram notification if user has Telegram username
            if (user?.telegramUsername) {
              try {
                const chainConfig = CHAIN_CONFIGS[chainId];
                const explorerUrl = chainConfig?.explorerUrl || 'https://etherscan.io';
                
                await notifyWalletTransaction(
                  user.telegramUsername,
                  wallet.name || 'Unnamed Wallet',
                  wallet.address,
                  txType,
                  `${tx.value} ${chainConfig?.nativeCurrency || 'ETH'}`,
                  wallet.chain,
                  tx.hash,
                  explorerUrl
                );
              } catch (notifError) {
                console.error('Failed to send Telegram notification:', notifError);
                // Don't fail the alert creation if notification fails
              }
            }
          } catch (alertError: any) {
            // Log but don't fail the entire operation
            console.error(`Error creating alert for tx ${tx.hash}:`, alertError.message);
          }
        }

        // Update lastChecked timestamp
        await prisma.watchlist.update({
          where: { id: wallet.id },
          data: { lastChecked: new Date() },
        });
      } catch (walletError: any) {
        console.error(`Error checking wallet ${wallet.address}:`, walletError.message);
        // Continue with other wallets
      }
    }

    return NextResponse.json({ 
      message: 'Watchlist checked for new transactions',
      walletsChecked: watchlistWallets.length,
      newAlerts: newAlertsCount,
    });
  } catch (error: any) {
    console.error('Error checking watchlist:', error);
    return NextResponse.json(
      { error: 'Failed to check watchlist for new transactions' },
      { status: 500 }
    );
  }
}
