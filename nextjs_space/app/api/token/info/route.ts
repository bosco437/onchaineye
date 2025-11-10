export const dynamic = 'force-dynamic';


import { NextRequest, NextResponse } from 'next/server';
import { getTokenInfo, isValidAddress, ChainId } from '@/lib/ethereum';
import { getSolanaTokenInfo, isValidSolanaAddress } from '@/lib/solana';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const address = searchParams.get('address');
    const chain = (searchParams.get('chain') || 'ethereum') as ChainId;

    if (!address) {
      return NextResponse.json(
        { error: 'Token contract address is required' },
        { status: 400 }
      );
    }

    // Handle Solana chain separately
    if (chain === 'solana') {
      if (!isValidSolanaAddress(address)) {
        return NextResponse.json(
          { error: 'Invalid Solana token address' },
          { status: 400 }
        );
      }

      const tokenInfo = await getSolanaTokenInfo(address);

      return NextResponse.json({
        ...tokenInfo,
        chain: 'solana',
      });
    }

    // Handle EVM chains
    if (!isValidAddress(address)) {
      return NextResponse.json(
        { error: 'Invalid contract address' },
        { status: 400 }
      );
    }

    const tokenInfo = await getTokenInfo(address, chain);

    return NextResponse.json(tokenInfo);
  } catch (error: any) {
    console.error('Error in token info API:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch token information' },
      { status: 500 }
    );
  }
}
