export const dynamic = 'force-dynamic';


import { NextRequest, NextResponse } from 'next/server';
import { getTokenHolders, isValidAddress, ChainId } from '@/lib/ethereum';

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

    if (!isValidAddress(address)) {
      return NextResponse.json(
        { error: 'Invalid contract address' },
        { status: 400 }
      );
    }

    const holders = await getTokenHolders(address, chain);

    return NextResponse.json({
      address,
      chain,
      holders,
      count: holders.length,
    });
  } catch (error: any) {
    console.error('Error in token holders API:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch token holders' },
      { status: 500 }
    );
  }
}
