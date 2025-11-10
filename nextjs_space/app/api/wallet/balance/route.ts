export const dynamic = 'force-dynamic';


import { NextRequest, NextResponse } from 'next/server';
import { getWalletBalance, getEthPrice, isValidAddress } from '@/lib/ethereum';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const address = searchParams.get('address');

    if (!address) {
      return NextResponse.json(
        { error: 'Wallet address is required' },
        { status: 400 }
      );
    }

    if (!isValidAddress(address)) {
      return NextResponse.json(
        { error: 'Invalid Ethereum address' },
        { status: 400 }
      );
    }

    const [balance, ethPrice] = await Promise.all([
      getWalletBalance(address),
      getEthPrice(),
    ]);

    const usdValue = (parseFloat(balance.balanceInEth) * ethPrice).toFixed(2);

    return NextResponse.json({
      ...balance,
      usdValue,
      ethPrice,
    });
  } catch (error: any) {
    console.error('Error in balance API:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch wallet balance' },
      { status: 500 }
    );
  }
}
