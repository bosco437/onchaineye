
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
    // Fetch token info first
    const tokenInfo = await getTokenInfo(address, chain);
    
    // Try to fetch holders
    let holdersData;
    try {
      holdersData = await getTokenHolders(address, chain);
    } catch (holderError: any) {
      if (holderError.message === 'API_PRO_REQUIRED') {
        return NextResponse.json({
          error: 'Holder list data requires an Etherscan API Pro subscription',
          errorType: 'API_PRO_REQUIRED',
          suggestion: 'The token holder list feature requires a paid Etherscan API Pro subscription. The free API tier includes holder data from recent transfers as a limited preview.',
          name: tokenInfo.name || 'Unknown Token',
          symbol: tokenInfo.symbol || 'UNKNOWN',
          chain: chain
        }, { status: 402 });
      }
      throw holderError;
    }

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
      chain: chain,
      note: holders.length > 0 ? 'Showing holders from recent transfers (limited preview with free API)' : undefined
    });
  } catch (error: any) {
    console.error('Bubble maps error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch holder data' },
      { status: 500 }
    );
  }
}
