
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getWalletTransactions, getAssetTransfers, ChainId, CHAIN_CONFIGS } from '@/lib/ethereum';
import { getSolanaTokenTransfers } from '@/lib/solana';
import { notifyWalletTransaction } from '@/lib/telegram';

// Map Prisma Chain enum to ChainId or 'solana'
function mapEnumToChainId(chain: string): ChainId | 'solana' {
  const mapping: Record<string, ChainId | 'solana'> = {
    ETHEREUM: 'ethereum',
    BASE: 'base',
    ARBITRUM: 'arbitrum',
    BSC: 'bnb',
    SOLANA: 'solana',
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

// Format token amount for display
function formatTokenAmount(value: number, decimals: number = 18): string {
  try {
    if (!value) return '0';
    const amount = value / Math.pow(10, decimals);
    if (amount < 0.0001) return amount.toExponential(2);
    if (amount < 1) return amount.toFixed(6);
    if (amount < 1000) return amount.toFixed(4);
    return amount.toLocaleString(undefined, { maximumFractionDigits: 2 });
  } catch (error) {
    return value.toString();
  }
}

// POST - Check for new transactions on all watchlist wallets
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Cleanup watchlist items for expired trial users (non-premium)
    try {
      const now = new Date();
      const expiredTrialUsers = await prisma.user.findMany({
        where: {
          isPremium: false,
          trialEndsAt: {
            lt: now
          }
        },
        select: { id: true }
      });

      if (expiredTrialUsers.length > 0) {
        await prisma.watchlist.deleteMany({
          where: {
            userId: {
              in: expiredTrialUsers.map(u => u.id)
            }
          }
        });
        console.log(`[Watchlist Check] Cleaned up watchlist items for ${expiredTrialUsers.length} expired trial users`);
      }
    } catch (cleanupError) {
      console.error('[Watchlist Check] Cleanup error:', cleanupError);
      // Continue with watchlist check even if cleanup fails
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
        const isSolana = chainId === 'solana';
        
        // Get chain config (only for EVM chains)
        const chainConfig = isSolana ? null : CHAIN_CONFIGS[chainId as ChainId];
        
        // Get the timestamp of the last checked time or 24 hours ago
        const lastChecked = wallet.lastChecked || new Date(Date.now() - 24 * 60 * 60 * 1000);
        
        // Get recent asset transfers (token buys/sells)
        const assetTransfers = isSolana 
          ? await getSolanaTokenTransfers(wallet.address, 30)
          : await getAssetTransfers(wallet.address, chainId as ChainId, 30);
        
        // Filter for new transfers since last check
        const newTransfers = assetTransfers.filter((transfer: any) => {
          // Convert hex block number to timestamp (approximate)
          const blockNum = parseInt(transfer.blockNum, 16);
          // We'll check if this transfer was processed before using the hash
          return true; // We'll check existence in DB instead
        });

        // Process token transfers (buys/sells)
        for (const transfer of newTransfers) {
          try {
            const txHash = transfer.hash || transfer.uniqueId;
            
            // Check if alert already exists for this transaction
            const existingAlert = await prisma.transactionAlert.findFirst({
              where: {
                watchlistId: wallet.id,
                txHash: txHash,
              },
            });

            if (existingAlert) {
              continue; // Skip if alert already exists
            }

            // Determine if this is a BUY or SELL
            const isBuy = transfer.direction === 'IN';
            const txType = isBuy ? 'BUY' : 'SELL';
            
            // Extract token information
            const tokenSymbol = transfer.asset || 'UNKNOWN';
            const tokenAmount = transfer.value || 0;
            const rawContract = transfer.rawContract?.address || '';
            
            // Format the amount - Solana already provides formatted values
            const formattedAmount = isSolana && transfer.valueFormatted
              ? transfer.valueFormatted
              : formatTokenAmount(
                  tokenAmount,
                  transfer.rawContract?.decimal || 18
                );

            // Create timestamp from block metadata
            const timestamp = transfer.metadata?.blockTimestamp 
              ? new Date(transfer.metadata.blockTimestamp)
              : new Date();

            // Only create alerts for recent transactions (within last check window)
            if (timestamp > lastChecked) {
              await prisma.transactionAlert.create({
                data: {
                  watchlistId: wallet.id,
                  txHash: txHash,
                  chain: wallet.chain,
                  fromAddress: transfer.from || '',
                  toAddress: transfer.to || '',
                  value: '0', // Native value, token transfers don't have ETH value
                  tokenSymbol: tokenSymbol,
                  tokenAmount: formattedAmount,
                  txType: txType,
                  timestamp: timestamp,
                  isRead: false,
                },
              });

              newAlertsCount++;
              
              // Send Telegram notification if user has Telegram username
              if (user?.telegramUsername) {
                try {
                  const explorerUrl = isSolana 
                    ? 'https://solscan.io' 
                    : (chainConfig?.explorerUrl || 'https://etherscan.io');
                  const action = isBuy ? 'bought' : 'sold';
                  const message = `${formattedAmount} $${tokenSymbol}`;
                  
                  await notifyWalletTransaction(
                    user.telegramUsername,
                    wallet.name || 'Unnamed Wallet',
                    wallet.address,
                    `${action.toUpperCase()}`,
                    message,
                    wallet.chain,
                    txHash,
                    explorerUrl
                  );
                } catch (notifError) {
                  console.error('Failed to send Telegram notification:', notifError);
                  // Don't fail the alert creation if notification fails
                }
              }
            }
          } catch (alertError: any) {
            // Log but don't fail the entire operation
            console.error(`Error creating alert for transfer:`, alertError.message);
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
