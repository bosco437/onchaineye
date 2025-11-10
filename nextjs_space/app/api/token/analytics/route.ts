
export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import {
  getHolderDistribution,
  performRiskAnalysis,
  getTokenPrice,
  getLiquidityMetrics,
  isValidAddress,
  ChainId,
} from '@/lib/ethereum';
import { analyzeSolanaToken, isValidSolanaAddress } from '@/lib/solana';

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

      const analysis = await analyzeSolanaToken(address);

      return NextResponse.json({
        holderDistribution: {
          topHolders: analysis.holders || [],
          totalHolders: analysis.holderCount || 0,
        },
        riskAnalysis: {
          score: analysis.riskScore || 0,
          riskFactors: analysis.riskFactors || [],
        },
        price: {
          usd: analysis.token?.price || 0,
        },
        liquidity: {
          totalLiquidity: analysis.liquidity || 0,
          liquidityPairs: [], // Solana doesn't have liquidity pairs in the same format as EVM
        },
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

    // Fetch all analytics in parallel
    const [holderDist, riskAnalysis, price, liquidity] = await Promise.all([
      getHolderDistribution(address, chain),
      performRiskAnalysis(address, chain),
      getTokenPrice(address, chain),
      getLiquidityMetrics(address, chain),
    ]);

    return NextResponse.json({
      holderDistribution: holderDist,
      riskAnalysis,
      price,
      liquidity,
      chain,
    });
  } catch (error: any) {
    console.error('Error in token analytics API:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch token analytics' },
      { status: 500 }
    );
  }
}
