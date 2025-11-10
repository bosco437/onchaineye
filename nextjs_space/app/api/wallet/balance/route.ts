export const dynamic = 'force-dynamic';


import { NextRequest, NextResponse } from 'next/server';
import { getWalletBalance, getNativeTokenPrice, isValidAddress, ChainId } from '@/lib/ethereum';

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
    return NextResponse.json(
      { error: error.message || 'Failed to fetch wallet balance' },
      { status: 500 }
    );
  }
}
