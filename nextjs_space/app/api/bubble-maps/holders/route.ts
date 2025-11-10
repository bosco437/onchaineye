
import { NextRequest, NextResponse } from 'next/server';
import { getTokenHolders, getTokenInfo, ChainId } from '@/lib/ethereum';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const address = searchParams.get('address');
  const chain = (searchParams.get('chain') || 'ethereum') as ChainId;

  if (!address) {
    return NextResponse.json(
      { error: 'Contract address is required' },
      { status: 400 }
    );
  }

  try {
    // Fetch token info and holders in parallel
    const [tokenInfo, holdersData] = await Promise.all([
      getTokenInfo(address, chain),
      getTokenHolders(address, chain)
    ]);

    // Calculate total supply
    const totalSupply = parseFloat(tokenInfo.totalSupply || '0');

    // Format holders for bubble visualization
    const holders = holdersData
      .slice(0, 50) // Top 50 holders for visualization
      .map((holder: any, index: number) => {
        const balance = parseFloat(holder.balance || '0');
        const percentage = totalSupply > 0 ? (balance / totalSupply) * 100 : 0;
        
        return {
          address: holder.address,
          balance: holder.balance,
          percentage: percentage,
          value: percentage, // Used for bubble size
          label: `#${index + 1} - ${percentage.toFixed(2)}%`
        };
      })
      .filter((holder: any) => holder.percentage > 0); // Remove zero balances

    return NextResponse.json({
      name: tokenInfo.name || 'Unknown Token',
      symbol: tokenInfo.symbol || 'UNKNOWN',
      totalSupply: tokenInfo.totalSupply || '0',
      holders: holders,
      chain: chain
    });
  } catch (error: any) {
    console.error('Bubble maps error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch holder data' },
      { status: 500 }
    );
  }
}
