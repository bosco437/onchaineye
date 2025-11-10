
import axios from 'axios';
import { ethers } from 'ethers';

const EVM_API_KEY = process.env.EVM_API_KEY;

// Chain configurations
export type ChainId = 'ethereum' | 'base' | 'bnb' | 'optimism' | 'arbitrum';

interface ChainConfig {
  id: ChainId;
  name: string;
  apiUrl: string;
  rpcUrl: string;
  nativeCurrency: string;
  explorerUrl: string;
}

export const CHAIN_CONFIGS: Record<ChainId, ChainConfig> = {
  ethereum: {
    id: 'ethereum',
    name: 'Ethereum',
    apiUrl: 'https://api.etherscan.io/api',
    rpcUrl: 'https://eth.llamarpc.com',
    nativeCurrency: 'ETH',
    explorerUrl: 'https://etherscan.io',
  },
  base: {
    id: 'base',
    name: 'Base',
    apiUrl: 'https://api.basescan.org/api',
    rpcUrl: 'https://mainnet.base.org',
    nativeCurrency: 'ETH',
    explorerUrl: 'https://basescan.org',
  },
  bnb: {
    id: 'bnb',
    name: 'BNB Smart Chain',
    apiUrl: 'https://api.bscscan.com/api',
    rpcUrl: 'https://bsc-dataseed.binance.org',
    nativeCurrency: 'BNB',
    explorerUrl: 'https://bscscan.com',
  },
  optimism: {
    id: 'optimism',
    name: 'Optimism',
    apiUrl: 'https://api-optimistic.etherscan.io/api',
    rpcUrl: 'https://mainnet.optimism.io',
    nativeCurrency: 'ETH',
    explorerUrl: 'https://optimistic.etherscan.io',
  },
  arbitrum: {
    id: 'arbitrum',
    name: 'Arbitrum One',
    apiUrl: 'https://api.arbiscan.io/api',
    rpcUrl: 'https://arb1.arbitrum.io/rpc',
    nativeCurrency: 'ETH',
    explorerUrl: 'https://arbiscan.io',
  },
};

// Get provider for a specific chain
function getProvider(chainId: ChainId = 'ethereum'): ethers.JsonRpcProvider {
  return new ethers.JsonRpcProvider(CHAIN_CONFIGS[chainId].rpcUrl);
}

export interface WalletBalance {
  address: string;
  balance: string;
  balanceInEth: string;
  usdValue?: string;
  chain: ChainId;
}

export interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  valueInEth: string;
  timestamp: string;
  blockNumber: string;
  gas: string;
  gasPrice: string;
  status: string;
}

export interface TokenInfo {
  address: string;
  name: string;
  symbol: string;
  decimals: string;
  totalSupply: string;
  price?: string;
  marketCap?: string;
}

export interface TokenHolder {
  address: string;
  balance: string;
  percentage: string;
}

export interface HolderDistribution {
  totalHolders: number;
  topHolders: TokenHolder[];
  concentration: {
    top10: string;
    top20: string;
    top50: string;
  };
}

export interface RiskAnalysis {
  contractVerified: boolean;
  isOpenSource: boolean;
  hasProxy: boolean;
  hasMintFunction: boolean;
  hasPauseFunction: boolean;
  isHoneypot: boolean;
  riskLevel: 'low' | 'medium' | 'high';
  riskFactors: string[];
}

export interface LiquidityMetrics {
  totalLiquidity: string;
  liquidityPairs: Array<{
    dex: string;
    pair: string;
    liquidity: string;
    volume24h: string;
  }>;
}

/**
 * Get balance for a wallet address on a specific chain
 */
export async function getWalletBalance(address: string, chainId: ChainId = 'ethereum'): Promise<WalletBalance> {
  try {
    const chainConfig = CHAIN_CONFIGS[chainId];
    const response = await axios.get(chainConfig.apiUrl, {
      params: {
        module: 'account',
        action: 'balance',
        address: address,
        tag: 'latest',
        apikey: EVM_API_KEY,
      },
    });

    if (response.data.status === '1') {
      const balanceWei = response.data.result;
      const balanceEth = ethers.formatEther(balanceWei);

      return {
        address,
        balance: balanceWei,
        balanceInEth: balanceEth,
        chain: chainId,
      };
    } else {
      throw new Error(response.data.message || 'Failed to fetch balance');
    }
  } catch (error) {
    console.error('Error fetching wallet balance:', error);
    throw error;
  }
}

/**
 * Get transaction history for a wallet address on a specific chain
 */
export async function getWalletTransactions(
  address: string,
  chainId: ChainId = 'ethereum',
  page: number = 1,
  offset: number = 10
): Promise<Transaction[]> {
  try {
    const chainConfig = CHAIN_CONFIGS[chainId];
    const response = await axios.get(chainConfig.apiUrl, {
      params: {
        module: 'account',
        action: 'txlist',
        address: address,
        startblock: 0,
        endblock: 99999999,
        page: page,
        offset: offset,
        sort: 'desc',
        apikey: EVM_API_KEY,
      },
    });

    if (response.data.status === '1') {
      return response.data.result.map((tx: any) => ({
        hash: tx.hash,
        from: tx.from,
        to: tx.to || '',
        value: tx.value,
        valueInEth: ethers.formatEther(tx.value),
        timestamp: new Date(parseInt(tx.timeStamp) * 1000).toISOString(),
        blockNumber: tx.blockNumber,
        gas: tx.gas,
        gasPrice: tx.gasPrice,
        status: tx.isError === '0' ? 'success' : 'failed',
      }));
    } else {
      return [];
    }
  } catch (error) {
    console.error('Error fetching transactions:', error);
    throw error;
  }
}

/**
 * Get ERC20 token balances for a wallet address on a specific chain
 */
export async function getTokenBalances(address: string, chainId: ChainId = 'ethereum'): Promise<any[]> {
  try {
    const chainConfig = CHAIN_CONFIGS[chainId];
    const response = await axios.get(chainConfig.apiUrl, {
      params: {
        module: 'account',
        action: 'tokentx',
        address: address,
        page: 1,
        offset: 100,
        sort: 'desc',
        apikey: EVM_API_KEY,
      },
    });

    if (response.data.status === '1') {
      // Group by token contract address and get unique tokens
      const tokenMap = new Map();
      
      response.data.result.forEach((tx: any) => {
        if (!tokenMap.has(tx.contractAddress)) {
          tokenMap.set(tx.contractAddress, {
            contractAddress: tx.contractAddress,
            name: tx.tokenName,
            symbol: tx.tokenSymbol,
            decimals: tx.tokenDecimal,
          });
        }
      });

      return Array.from(tokenMap.values());
    } else {
      return [];
    }
  } catch (error) {
    console.error('Error fetching token balances:', error);
    throw error;
  }
}

/**
 * Get token information by contract address on a specific chain
 */
export async function getTokenInfo(contractAddress: string, chainId: ChainId = 'ethereum'): Promise<TokenInfo> {
  try {
    const chainConfig = CHAIN_CONFIGS[chainId];
    const provider = getProvider(chainId);
    
    // Get token supply
    const supplyResponse = await axios.get(chainConfig.apiUrl, {
      params: {
        module: 'stats',
        action: 'tokensupply',
        contractaddress: contractAddress,
        apikey: EVM_API_KEY,
      },
    });

    // Get contract ABI to read token details
    const abiResponse = await axios.get(chainConfig.apiUrl, {
      params: {
        module: 'contract',
        action: 'getabi',
        address: contractAddress,
        apikey: EVM_API_KEY,
      },
    });

    let name = 'Unknown';
    let symbol = 'Unknown';
    let decimals = '18';

    if (abiResponse.data.status === '1') {
      try {
        const abi = JSON.parse(abiResponse.data.result);
        const contract = new ethers.Contract(contractAddress, abi, provider);

        // Try to get token details
        try {
          name = await contract.name();
        } catch (e) {
          console.log('Could not fetch name');
        }
        
        try {
          symbol = await contract.symbol();
        } catch (e) {
          console.log('Could not fetch symbol');
        }
        
        try {
          decimals = (await contract.decimals()).toString();
        } catch (e) {
          console.log('Could not fetch decimals');
        }
      } catch (error) {
        console.error('Error reading contract:', error);
      }
    }

    return {
      address: contractAddress,
      name,
      symbol,
      decimals,
      totalSupply: supplyResponse.data.result || '0',
    };
  } catch (error) {
    console.error('Error fetching token info:', error);
    throw error;
  }
}

/**
 * Get token holder information
 */
export async function getTokenHolders(
  contractAddress: string,
  chainId: ChainId = 'ethereum'
): Promise<TokenHolder[]> {
  try {
    const chainConfig = CHAIN_CONFIGS[chainId];
    const response = await axios.get(chainConfig.apiUrl, {
      params: {
        module: 'token',
        action: 'tokenholderlist',
        contractaddress: contractAddress,
        page: 1,
        offset: 100,
        apikey: EVM_API_KEY,
      },
    });

    if (response.data.status === '1' && response.data.result) {
      return response.data.result.map((holder: any) => ({
        address: holder.TokenHolderAddress,
        balance: holder.TokenHolderQuantity,
        percentage: (parseFloat(holder.TokenHolderQuantity) / 100).toFixed(2),
      }));
    } else {
      return [];
    }
  } catch (error) {
    console.error('Error fetching token holders:', error);
    return [];
  }
}

/**
 * Get holder distribution analysis
 */
export async function getHolderDistribution(
  contractAddress: string,
  chainId: ChainId = 'ethereum'
): Promise<HolderDistribution> {
  try {
    const holders = await getTokenHolders(contractAddress, chainId);
    
    if (holders.length === 0) {
      return {
        totalHolders: 0,
        topHolders: [],
        concentration: {
          top10: '0',
          top20: '0',
          top50: '0',
        },
      };
    }

    // Calculate concentration
    const top10 = holders.slice(0, 10).reduce((sum, h) => sum + parseFloat(h.percentage), 0);
    const top20 = holders.slice(0, 20).reduce((sum, h) => sum + parseFloat(h.percentage), 0);
    const top50 = holders.slice(0, 50).reduce((sum, h) => sum + parseFloat(h.percentage), 0);

    return {
      totalHolders: holders.length,
      topHolders: holders.slice(0, 10),
      concentration: {
        top10: top10.toFixed(2),
        top20: top20.toFixed(2),
        top50: top50.toFixed(2),
      },
    };
  } catch (error) {
    console.error('Error calculating holder distribution:', error);
    throw error;
  }
}

/**
 * Perform risk analysis on a token contract
 */
export async function performRiskAnalysis(
  contractAddress: string,
  chainId: ChainId = 'ethereum'
): Promise<RiskAnalysis> {
  try {
    const chainConfig = CHAIN_CONFIGS[chainId];
    const riskFactors: string[] = [];
    
    // Check if contract is verified
    const sourceCodeResponse = await axios.get(chainConfig.apiUrl, {
      params: {
        module: 'contract',
        action: 'getsourcecode',
        address: contractAddress,
        apikey: EVM_API_KEY,
      },
    });

    const contractVerified = sourceCodeResponse.data.status === '1' && 
                            sourceCodeResponse.data.result[0]?.SourceCode !== '';
    const isOpenSource = contractVerified;

    if (!contractVerified) {
      riskFactors.push('Contract is not verified');
    }

    // Check for proxy pattern
    const hasProxy = sourceCodeResponse.data.result[0]?.Proxy === '1';
    if (hasProxy) {
      riskFactors.push('Contract uses proxy pattern (upgradeable)');
    }

    // Check for common risky functions in source code
    let hasMintFunction = false;
    let hasPauseFunction = false;
    
    if (isOpenSource) {
      const sourceCode = sourceCodeResponse.data.result[0]?.SourceCode?.toLowerCase() || '';
      hasMintFunction = sourceCode.includes('function mint') || sourceCode.includes('function _mint');
      hasPauseFunction = sourceCode.includes('function pause') || sourceCode.includes('whenpaused');
      
      if (hasMintFunction) {
        riskFactors.push('Contract has minting capabilities');
      }
      if (hasPauseFunction) {
        riskFactors.push('Contract can be paused');
      }
    }

    // Simplified honeypot check - in production, you'd use dedicated APIs
    const isHoneypot = false; // Would need specialized honeypot detection API

    // Calculate risk level
    let riskLevel: 'low' | 'medium' | 'high' = 'low';
    if (riskFactors.length === 0) {
      riskLevel = 'low';
    } else if (riskFactors.length <= 2) {
      riskLevel = 'medium';
    } else {
      riskLevel = 'high';
    }

    if (!contractVerified) {
      riskLevel = 'high';
    }

    return {
      contractVerified,
      isOpenSource,
      hasProxy,
      hasMintFunction,
      hasPauseFunction,
      isHoneypot,
      riskLevel,
      riskFactors,
    };
  } catch (error) {
    console.error('Error performing risk analysis:', error);
    throw error;
  }
}

/**
 * Get token price from DEX (simplified - would use real DEX APIs in production)
 */
export async function getTokenPrice(
  contractAddress: string,
  chainId: ChainId = 'ethereum'
): Promise<{ price: string; priceChange24h: string }> {
  try {
    // In production, integrate with DEX APIs like:
    // - DexScreener API
    // - CoinGecko API
    // - DEXTools API
    // For now, return mock data structure
    return {
      price: '0.00',
      priceChange24h: '0.00',
    };
  } catch (error) {
    console.error('Error fetching token price:', error);
    return {
      price: 'N/A',
      priceChange24h: 'N/A',
    };
  }
}

/**
 * Get liquidity metrics for a token
 */
export async function getLiquidityMetrics(
  contractAddress: string,
  chainId: ChainId = 'ethereum'
): Promise<LiquidityMetrics> {
  try {
    // In production, integrate with DEX APIs to get real liquidity data
    // For now, return structure that can be populated later
    return {
      totalLiquidity: '0',
      liquidityPairs: [],
    };
  } catch (error) {
    console.error('Error fetching liquidity metrics:', error);
    return {
      totalLiquidity: 'N/A',
      liquidityPairs: [],
    };
  }
}

/**
 * Get native token price (ETH, BNB, etc.)
 */
export async function getNativeTokenPrice(chainId: ChainId = 'ethereum'): Promise<number> {
  try {
    // Simple price fetching - could be enhanced with real-time APIs
    const chainConfig = CHAIN_CONFIGS[chainId];
    
    // Using a simple price oracle - in production use CoinGecko or similar
    const response = await axios.get('https://api.coingecko.com/api/v3/simple/price', {
      params: {
        ids: chainConfig.nativeCurrency.toLowerCase() === 'bnb' ? 'binancecoin' : 'ethereum',
        vs_currencies: 'usd',
      },
    });

    const coinId = chainConfig.nativeCurrency.toLowerCase() === 'bnb' ? 'binancecoin' : 'ethereum';
    return response.data[coinId]?.usd || 0;
  } catch (error) {
    console.error('Error fetching native token price:', error);
    return 0;
  }
}

/**
 * Validate Ethereum address
 */
export function isValidAddress(address: string): boolean {
  return ethers.isAddress(address);
}
