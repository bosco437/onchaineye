
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getAssetTransfers, ChainId, CHAIN_CONFIGS } from '@/lib/ethereum';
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

export async function POST(request: NextRequest) {
  try {
    // Check admin authentication
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 403 }
      );
    }

    console.log('[ADMIN TRIGGER] Starting manual watchlist check for all users...');

    // Get all WALLET type watchlist items with alertsEnabled
    const watchlistWallets = await prisma.watchlist.findMany({
      where: {
        type: 'WALLET',
        alertsEnabled: true,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            telegramUsername: true,
          },
        },
      },
    });

    console.log(`[ADMIN TRIGGER] Found ${watchlistWallets.length} watchlist wallets to check`);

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
        
        console.log(`[ADMIN TRIGGER] Found ${assetTransfers.length} transfers for ${wallet.address} on ${wallet.chain}`);

        // Process token transfers (buys/sells)
        for (const transfer of assetTransfers) {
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
              if (wallet.user.telegramUsername) {
                try {
                  const explorerUrl = isSolana 
                    ? 'https://solscan.io' 
                    : (chainConfig?.explorerUrl || 'https://etherscan.io');
                  const action = isBuy ? 'bought' : 'sold';
                  const message = `${formattedAmount} $${tokenSymbol}`;
                  
                  await notifyWalletTransaction(
                    wallet.user.telegramUsername,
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
        console.error(`Error processing wallet ${wallet.address}:`, walletError.message);
      }
    }

    console.log(`[ADMIN TRIGGER] Completed. Checked ${watchlistWallets.length} wallets, created ${newAlertsCount} new alerts`);

    return NextResponse.json({
      success: true,
      message: 'Watchlist check completed successfully',
      walletsChecked: watchlistWallets.length,
      alertsCreated: newAlertsCount,
      triggeredBy: session.user.email,
      triggeredAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('[ADMIN TRIGGER] Error:', error);
    return NextResponse.json(
      { error: 'Failed to trigger watchlist check', details: error.message },
      { status: 500 }
    );
  }
}
