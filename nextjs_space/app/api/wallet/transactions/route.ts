export const dynamic = 'force-dynamic';


import { NextRequest, NextResponse } from 'next/server';
import { getWalletTransactions, isValidAddress, ChainId } from '@/lib/ethereum';
import { getSolanaTransactions, isValidSolanaAddress } from '@/lib/solana';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const address = searchParams.get('address');
    const chain = (searchParams.get('chain') || 'ethereum') as ChainId;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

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

      const transactions = await getSolanaTransactions(address, limit);

      return NextResponse.json({
        address,
        chain: 'solana',
        transactions,
        page,
        limit,
        count: transactions.length,
      });
    }

    // Handle EVM chains
    if (!isValidAddress(address)) {
      return NextResponse.json(
        { error: 'Invalid address' },
        { status: 400 }
      );
    }

    const transactions = await getWalletTransactions(address, chain, page, limit);

    return NextResponse.json({
      address,
      chain,
      transactions,
      page,
      limit,
      count: transactions.length,
    });
  } catch (error: any) {
    console.error('Error in transactions API:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch transactions' },
      { status: 500 }
    );
  }
}
