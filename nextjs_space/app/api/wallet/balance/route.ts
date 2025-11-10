export const dynamic = 'force-dynamic';


import { NextRequest, NextResponse } from 'next/server';
import { getWalletBalance, getNativeTokenPrice, isValidAddress, ChainId, CHAIN_CONFIGS } from '@/lib/ethereum';
import { getSolanaBalance, getSolPrice, isValidSolanaAddress } from '@/lib/solana';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const address = searchParams.get('address');
  const chain = (searchParams.get('chain') || 'ethereum') as ChainId;
  
  try {

    if (!address) {
      return NextResponse.json(
        { error: 'Wallet address is required' },
        { status: 400 }
      );
    }

    // Handle Solana chain separately
    if (chain === 'solana') {
      if (!isValidSolanaAddress(address)) {
        return NextResponse.json(
          { error: 'Invalid Solana address' },
          { status: 400 }
        );
      }

      const [balance, solPrice] = await Promise.all([
        getSolanaBalance(address),
        getSolPrice(),
      ]);

      const usdValue = (balance * solPrice).toFixed(2);

      return NextResponse.json({
        address,
        balance: (balance * 1e9).toString(), // Convert to lamports
        balanceInEth: balance.toString(), // Actually in SOL
        usdValue,
        tokenPrice: solPrice,
        chain: 'solana',
      });
    }

    // Handle EVM chains
    if (!isValidAddress(address)) {
      return NextResponse.json(
        { error: 'Invalid address' },
        { status: 400 }
      );
    }

    const [balance, tokenPrice] = await Promise.all([
      getWalletBalance(address, chain),
      getNativeTokenPrice(chain),
    ]);

    const usdValue = (parseFloat(balance.balanceInEth) * tokenPrice).toFixed(2);

    return NextResponse.json({
      ...balance,
      usdValue,
      tokenPrice,
    });
  } catch (error: any) {
    console.error('Error in balance API:', error);
    
    // Check if it's a rate limit error
    const errorMessage = error.message || 'Failed to fetch wallet balance';
    if (errorMessage.includes('high network activity') || errorMessage.includes('temporarily unavailable')) {
      return NextResponse.json(
        { 
          error: 'API temporarily unavailable due to high network activity. Please try again in a few moments.',
          chain: chain
        },
        { status: 503 }
      );
    }
    
    return NextResponse.json(
      { error: errorMessage, chain: chain },
      { status: 500 }
    );
  }
}
