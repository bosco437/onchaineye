export const dynamic = 'force-dynamic';


import { NextRequest, NextResponse } from 'next/server';
import { getTokenBalances, isValidAddress, ChainId } from '@/lib/ethereum';
import { getSolanaTokenBalances, isValidSolanaAddress } from '@/lib/solana';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const address = searchParams.get('address');
    const chain = (searchParams.get('chain') || 'ethereum') as ChainId;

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

      const tokens = await getSolanaTokenBalances(address);

      return NextResponse.json({
        address,
        chain: 'solana',
        tokens,
        count: tokens.length,
      });
    }

    // Handle EVM chains
    if (!isValidAddress(address)) {
      return NextResponse.json(
        { error: 'Invalid address' },
        { status: 400 }
      );
    }

    const tokens = await getTokenBalances(address, chain);

    return NextResponse.json({
      address,
      chain,
      tokens,
      count: tokens.length,
    });
  } catch (error: any) {
    console.error('Error in tokens API:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch token balances' },
      { status: 500 }
    );
  }
}
