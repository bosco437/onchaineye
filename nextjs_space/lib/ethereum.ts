
import axios from 'axios';
import { ethers } from 'ethers';
import { Alchemy, Network } from 'alchemy-sdk';

const EVM_API_KEY = process.env.EVM_API_KEY;
const ALCHEMY_API_KEY = process.env.ALCHEMY_API_KEY;
const MORALIS_API_KEY = process.env.MORALIS_API_KEY;
const MORALIS_BASE_URL = 'https://deep-index.moralis.io/api/v2.2';

// Chain configurations
export type ChainId = 'ethereum' | 'base' | 'bnb' | 'optimism' | 'arbitrum' | 'polygon' | 'solana';

interface ChainConfig {
  id: ChainId;
  name: string;
  apiUrl: string;
  rpcUrl: string;
  nativeCurrency: string;
  explorerUrl: string;
  alchemyNetwork?: Network; // Alchemy network identifier
  moralisChainId?: string; // Moralis chain identifier (not used for Solana)
  isSolana?: boolean; // Flag to identify Solana chain
}

export const CHAIN_CONFIGS: Record<ChainId, ChainConfig> = {
  ethereum: {
    id: 'ethereum',
    name: 'Ethereum',
    apiUrl: 'https://api.etherscan.io/v2/api?chainid=1',
    rpcUrl: `https://eth-mainnet.g.alchemy.com/v2/${ALCHEMY_API_KEY}`,
    nativeCurrency: 'ETH',
    explorerUrl: 'https://etherscan.io',
    alchemyNetwork: Network.ETH_MAINNET,
    moralisChainId: '0x1',
  },
  base: {
    id: 'base',
    name: 'Base',
    apiUrl: 'https://api.etherscan.io/v2/api?chainid=8453',
    rpcUrl: `https://base-mainnet.g.alchemy.com/v2/\${ALCHEMY_API_KEY}`,
    nativeCurrency: 'ETH',
    explorerUrl: 'https://basescan.org',
    alchemyNetwork: Network.BASE_MAINNET,
    moralisChainId: '0x2105',
  },
  bnb: {
    id: 'bnb',
    name: 'BNB Smart Chain',
    apiUrl: 'https://api.etherscan.io/v2/api?chainid=56',
    rpcUrl: 'https://bsc-dataseed.binance.org',
    nativeCurrency: 'BNB',
    explorerUrl: 'https://bscscan.com',
    moralisChainId: '0x38',
  },
  optimism: {
    id: 'optimism',
    name: 'Optimism',
    apiUrl: 'https://api.etherscan.io/v2/api?chainid=10',
    rpcUrl: `https://opt-mainnet.g.alchemy.com/v2/\${ALCHEMY_API_KEY}`,
    nativeCurrency: 'ETH',
    explorerUrl: 'https://optimistic.etherscan.io',
    alchemyNetwork: Network.OPT_MAINNET,
    moralisChainId: '0xa',
  },
  arbitrum: {
    id: 'arbitrum',
    name: 'Arbitrum One',
    apiUrl: 'https://api.etherscan.io/v2/api?chainid=42161',
    rpcUrl: `https://arb-mainnet.g.alchemy.com/v2/\${ALCHEMY_API_KEY}`,
    nativeCurrency: 'ETH',
    explorerUrl: 'https://arbiscan.io',
    alchemyNetwork: Network.ARB_MAINNET,
    moralisChainId: '0xa4b1',
  },
  polygon: {
    id: 'polygon',
    name: 'Polygon',
    apiUrl: 'https://api.etherscan.io/v2/api?chainid=137',
    rpcUrl: `https://polygon-mainnet.g.alchemy.com/v2/\${ALCHEMY_API_KEY}`,
    nativeCurrency: 'MATIC',
    explorerUrl: 'https://polygonscan.com',
    alchemyNetwork: Network.MATIC_MAINNET,
    moralisChainId: '0x89',
  },
  solana: {
    id: 'solana',
    name: 'Solana',
    apiUrl: 'https://api.helius.xyz',
    rpcUrl: `https://mainnet.helius-rpc.com/?api-key=${process.env.HELIUS_API_KEY}`,
    nativeCurrency: 'SOL',
    explorerUrl: 'https://solscan.io',
    isSolana: true,
  },
};

// Get Alchemy SDK instance for a specific chain
function getAlchemy(chainId: ChainId = 'ethereum'): Alchemy | null {
  const chainConfig = CHAIN_CONFIGS[chainId];
  
  // Return null for Solana or chains without Alchemy support
  if (chainConfig.isSolana || !chainConfig.alchemyNetwork || !ALCHEMY_API_KEY) {
    return null;
  }
  
  return new Alchemy({
    apiKey: ALCHEMY_API_KEY,
    network: chainConfig.alchemyNetwork,
  });
}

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
 * Get balance for a wallet address on a specific chain using Moralis API
 */
export async function getWalletBalance(address: string, chainId: ChainId = 'ethereum'): Promise<WalletBalance> {
  try {
    const chainConfig = CHAIN_CONFIGS[chainId];
    const alchemy = getAlchemy(chainId);
    
    // Try Alchemy API first (for supported chains)
    if (alchemy) {
      try {
        console.log(`Fetching balance for ${address} on ${chainId} using Alchemy...`);
        const balance = await alchemy.core.getBalance(address);
        const balanceWei = balance.toString();
        const balanceEth = ethers.formatEther(balanceWei);

        return {
          address,
          balance: balanceWei,
          balanceInEth: balanceEth,
          chain: chainId,
        };
      } catch (alchemyError) {
        console.log('Alchemy API error, falling back to Moralis:', alchemyError);
      }
    }
    
    // Try Moralis API as fallback
    if (MORALIS_API_KEY) {
      try {
        const response = await axios.get(`${MORALIS_BASE_URL}/${address}/balance`, {
          headers: {
            'X-API-Key': MORALIS_API_KEY,
          },
          params: {
            chain: chainConfig.moralisChainId,
          },
        });

        if (response.data && response.data.balance) {
          const balanceWei = response.data.balance;
          const balanceEth = ethers.formatEther(balanceWei);

          return {
            address,
            balance: balanceWei,
            balanceInEth: balanceEth,
            chain: chainId,
          };
        }
      } catch (moralisError) {
        console.log('Moralis API error, falling back to Etherscan:', moralisError);
      }
    }

    // Fallback to Etherscan API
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
      const errorMsg = response.data.result || response.data.message || 'Failed to fetch balance';
      throw new Error(errorMsg);
    }
  } catch (error) {
    console.error('Error fetching wallet balance:', error);
    throw error;
  }
}

/**
 * Get transaction history for a wallet address on a specific chain using Moralis API
 */
export async function getWalletTransactions(
  address: string,
  chainId: ChainId = 'ethereum',
  page: number = 1,
  offset: number = 10
): Promise<Transaction[]> {
  try {
    const chainConfig = CHAIN_CONFIGS[chainId];
    
    // Try Moralis API first
    if (MORALIS_API_KEY) {
      try {
        const response = await axios.get(`${MORALIS_BASE_URL}/${address}`, {
          headers: {
            'X-API-Key': MORALIS_API_KEY,
          },
          params: {
            chain: chainConfig.moralisChainId,
            limit: offset,
          },
        });

        if (response.data && response.data.result) {
          return response.data.result.map((tx: any) => ({
            hash: tx.hash,
            from: tx.from_address,
            to: tx.to_address || '',
            value: tx.value,
            valueInEth: ethers.formatEther(tx.value),
            timestamp: tx.block_timestamp,
            blockNumber: tx.block_number.toString(),
            gas: tx.gas.toString(),
            gasPrice: tx.gas_price,
            status: tx.receipt_status === '1' ? 'success' : 'failed',
          }));
        }
      } catch (moralisError) {
        console.log('Moralis API error, falling back to Etherscan:', moralisError);
      }
    }

    // Fallback to Etherscan API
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
 * Get ERC20 token balances for a wallet address on a specific chain using Moralis API
 */
export async function getTokenBalances(address: string, chainId: ChainId = 'ethereum'): Promise<any[]> {
  try {
    const chainConfig = CHAIN_CONFIGS[chainId];
    const alchemy = getAlchemy(chainId);
    
    // Try Alchemy API first for supported chains
    if (alchemy) {
      try {
        console.log(`Fetching token balances for ${address} on ${chainId} using Alchemy...`);
        
        const balances = await alchemy.core.getTokenBalances(address);
        console.log(`Alchemy returned ${balances.tokenBalances.length} token balances`);

        if (balances.tokenBalances && balances.tokenBalances.length > 0) {
          // Process tokens with metadata
          const tokensWithMetadata = await Promise.all(
            balances.tokenBalances
              .filter(token => token.tokenBalance && token.tokenBalance !== '0x0')
              .map(async (token: any) => {
                try {
                  // Get token metadata from Alchemy
                  const metadata = await alchemy.core.getTokenMetadata(token.contractAddress);
                  const decimals = metadata.decimals || 18;
                  const balance = token.tokenBalance;
                  const balanceNum = parseInt(balance, 16);
                  const balanceFormatted = (balanceNum / Math.pow(10, decimals)).toFixed(6);

                  // Try to get price from CoinGecko or other sources
                  let usdValue = null;
                  let price = null;

                  return {
                    contractAddress: token.contractAddress,
                    name: metadata.name || 'Unknown Token',
                    symbol: metadata.symbol || '???',
                    decimals: decimals.toString(),
                    balance: balanceNum.toString(),
                    balanceFormatted: balanceFormatted,
                    price: price,
                    usdValue: usdValue,
                    logo: metadata.logo || null,
                    thumbnail: metadata.logo || null,
                  };
                } catch (metadataError) {
                  console.error(`Error fetching metadata for ${token.contractAddress}:`, metadataError);
                  return null;
                }
              })
          );

          // Filter out null values and tokens with zero balance
          const validTokens = tokensWithMetadata.filter(token => token !== null && parseFloat(token.balanceFormatted) > 0);
          console.log(`Returning ${validTokens.length} valid tokens with non-zero balance`);
          
          return validTokens;
        }

        return [];
      } catch (alchemyError: any) {
        console.error('Alchemy API error:', alchemyError.message);
        console.log('Falling back to alternative methods...');
      }
    }
    
    // Try Moralis API as fallback (for chains not supported by Alchemy like BNB)
    if (MORALIS_API_KEY && chainConfig.moralisChainId) {
      try {
        console.log(`Fetching token balances for ${address} on ${chainId} using Moralis...`);
        
        const response = await axios.get(`${MORALIS_BASE_URL}/${address}/erc20`, {
          headers: {
            'X-API-Key': MORALIS_API_KEY,
            'accept': 'application/json',
          },
          params: {
            chain: chainConfig.moralisChainId,
          },
        });

        console.log(`Moralis API response status: ${response.status}`);
        console.log(`Moralis API returned ${response.data?.length || 0} tokens`);

        if (response.data && Array.isArray(response.data)) {
          // Process tokens with price data
          const tokensWithPrices = await Promise.all(
            response.data.map(async (token: any) => {
              const decimals = parseInt(token.decimals || '18');
              const balance = token.balance;
              const balanceFormatted = (parseFloat(balance) / Math.pow(10, decimals)).toFixed(6);

              // Try to get price data from Moralis
              let usdValue = null;
              let price = null;
              
              try {
                const priceResponse = await axios.get(
                  `${MORALIS_BASE_URL}/erc20/${token.token_address}/price`,
                  {
                    headers: {
                      'X-API-Key': MORALIS_API_KEY,
                      'accept': 'application/json',
                    },
                    params: {
                      chain: chainConfig.moralisChainId,
                    },
                  }
                );

                if (priceResponse.data && priceResponse.data.usdPrice) {
                  price = priceResponse.data.usdPrice.toString();
                  usdValue = (parseFloat(balanceFormatted) * parseFloat(price)).toFixed(2);
                }
              } catch (priceError: any) {
                // Price not available, that's okay - many tokens don't have price data
                console.log(`No price data for ${token.symbol}:`, priceError.response?.data?.message || priceError.message);
              }

              return {
                contractAddress: token.token_address,
                name: token.name || 'Unknown Token',
                symbol: token.symbol || '???',
                decimals: token.decimals,
                balance: balance,
                balanceFormatted: balanceFormatted,
                price: price,
                usdValue: usdValue,
                logo: token.logo || null,
                thumbnail: token.thumbnail || null,
              };
            })
          );

          // Filter out tokens with zero balance
          const nonZeroTokens = tokensWithPrices.filter(token => parseFloat(token.balance) > 0);
          console.log(`Returning ${nonZeroTokens.length} tokens with non-zero balance`);
          
          return nonZeroTokens;
        }

        return [];
      } catch (moralisError: any) {
        console.error('Moralis API error details:', {
          message: moralisError.message,
          response: moralisError.response?.data,
          status: moralisError.response?.status,
        });
        console.log('Moralis API unavailable, trying Etherscan fallback...');
      }
    }

    // Final fallback: Use Ankr API for BNB Chain (free, no API key required)
    if (chainId === 'bnb') {
      try {
        console.log(`Using Ankr API for BNB Chain token balances...`);
        
        const ankrResponse = await axios.post('https://rpc.ankr.com/multichain', {
          jsonrpc: '2.0',
          method: 'ankr_getAccountBalance',
          params: {
            blockchain: 'bsc',
            walletAddress: address,
          },
          id: 1,
        });

        if (ankrResponse.data?.result?.assets) {
          const assets = ankrResponse.data.result.assets;
          console.log(`Ankr returned ${assets.length} assets`);
          
          const tokens = assets
            .filter((asset: any) => asset.tokenType === 'ERC20' && parseFloat(asset.balance) > 0)
            .map((asset: any) => {
              const balanceFormatted = parseFloat(asset.balance).toFixed(6);
              
              return {
                contractAddress: asset.contractAddress || 'unknown',
                name: asset.tokenName || 'Unknown Token',
                symbol: asset.tokenSymbol || '???',
                decimals: asset.tokenDecimals?.toString() || '18',
                balance: asset.balanceRawInteger || '0',
                balanceFormatted: balanceFormatted,
                price: asset.tokenPrice || null,
                usdValue: asset.balanceUsd || null,
                logo: asset.thumbnail || null,
                thumbnail: asset.thumbnail || null,
              };
            });

          console.log(`Ankr returned ${tokens.length} tokens with non-zero balance`);
          return tokens;
        }

        console.log('Ankr API returned no assets');
        return [];
      } catch (ankrError: any) {
        console.error('Ankr API error:', ankrError.response?.data || ankrError.message);
        console.log('Falling back to RPC provider...');
      }
    }

    // Fallback to Etherscan API for other chains
    const txResponse = await axios.get(chainConfig.apiUrl, {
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

    if (txResponse.data.status !== '1') {
      return [];
    }

    const tokenMap = new Map();
    
    txResponse.data.result.forEach((tx: any) => {
      if (!tokenMap.has(tx.contractAddress)) {
        tokenMap.set(tx.contractAddress, {
          contractAddress: tx.contractAddress,
          name: tx.tokenName,
          symbol: tx.tokenSymbol,
          decimals: tx.tokenDecimal,
        });
      }
    });

    const tokens = Array.from(tokenMap.values());
    const balancePromises = tokens.map(async (token) => {
      try {
        const balanceResponse = await axios.get(chainConfig.apiUrl, {
          params: {
            module: 'account',
            action: 'tokenbalance',
            contractaddress: token.contractAddress,
            address: address,
            tag: 'latest',
            apikey: EVM_API_KEY,
          },
        });

        if (balanceResponse.data.status === '1') {
          const balance = balanceResponse.data.result;
          const decimals = parseInt(token.decimals);
          const balanceFormatted = (parseInt(balance) / Math.pow(10, decimals)).toFixed(4);

          let usdValue = null;
          let price = null;
          try {
            const priceData = await getDexScreenerData(token.contractAddress, chainId);
            if (priceData) {
              price = priceData.priceUsd;
              usdValue = (parseFloat(balanceFormatted) * parseFloat(priceData.priceUsd)).toFixed(2);
            }
          } catch (priceError) {
            // Price data not available
          }

          return {
            ...token,
            balance: balance,
            balanceFormatted: balanceFormatted,
            price: price,
            usdValue: usdValue,
          };
        }
        return { ...token, balance: '0', balanceFormatted: '0', price: null, usdValue: null };
      } catch (error) {
        console.error(`Error fetching balance for token ${token.symbol}:`, error);
        return { ...token, balance: '0', balanceFormatted: '0', price: null, usdValue: null };
      }
    });

    const tokensWithBalances = await Promise.all(balancePromises);
    return tokensWithBalances.filter(token => parseFloat(token.balance) > 0);
  } catch (error) {
    console.error('Error fetching token balances:', error);
    throw error;
  }
}

/**
 * Check if a contract exists on a specific chain
 */
export async function checkContractExists(contractAddress: string, chainId: ChainId = 'ethereum'): Promise<boolean> {
  try {
    const provider = getProvider(chainId);
    const code = await provider.getCode(contractAddress);
    return code !== '0x';
  } catch (error) {
    console.error('Error checking contract existence:', error);
    return false;
  }
}

/**
 * Find which chains have this contract deployed
 */
export async function findContractChains(contractAddress: string): Promise<ChainId[]> {
  const chains: ChainId[] = ['ethereum', 'base', 'bnb', 'optimism', 'arbitrum'];
  const results = await Promise.all(
    chains.map(async (chain) => ({
      chain,
      exists: await checkContractExists(contractAddress, chain),
    }))
  );
  return results.filter(r => r.exists).map(r => r.chain);
}

/**
 * Get token information by contract address on a specific chain using Moralis API
 */
export async function getTokenInfo(contractAddress: string, chainId: ChainId = 'ethereum'): Promise<TokenInfo> {
  try {
    const chainConfig = CHAIN_CONFIGS[chainId];
    const provider = getProvider(chainId);
    
    // First check if contract exists on this chain
    const contractExists = await checkContractExists(contractAddress, chainId);
    if (!contractExists) {
      throw new Error(`Contract does not exist on ${chainConfig.name}. Try selecting a different chain.`);
    }

    let name = 'Unknown';
    let symbol = 'Unknown';
    let decimals = '18';
    let totalSupply = '0';
    let price;
    let marketCap;

    // Try Moralis API first
    if (MORALIS_API_KEY) {
      try {
        const metadataResponse = await axios.get(`${MORALIS_BASE_URL}/erc20/metadata`, {
          headers: {
            'X-API-Key': MORALIS_API_KEY,
          },
          params: {
            chain: chainConfig.moralisChainId,
            addresses: [contractAddress],
          },
        });

        if (metadataResponse.data && metadataResponse.data.length > 0) {
          const tokenData = metadataResponse.data[0];
          name = tokenData.name || name;
          symbol = tokenData.symbol || symbol;
          decimals = tokenData.decimals?.toString() || decimals;
          totalSupply = tokenData.total_supply 
            ? ethers.formatUnits(tokenData.total_supply, parseInt(decimals))
            : totalSupply;
        }

        // Try to get price data from Moralis
        try {
          const priceResponse = await axios.get(`${MORALIS_BASE_URL}/erc20/${contractAddress}/price`, {
            headers: {
              'X-API-Key': MORALIS_API_KEY,
            },
            params: {
              chain: chainConfig.moralisChainId,
            },
          });

          if (priceResponse.data) {
            price = priceResponse.data.usdPrice?.toString();
            
            // Calculate market cap if we have price and supply
            if (price && totalSupply && totalSupply !== '0') {
              const mcap = parseFloat(price) * parseFloat(totalSupply);
              marketCap = mcap.toFixed(2);
            }
          }
        } catch (priceError) {
          console.log('Price data not available from Moralis');
        }

        // Return if we got the data from Moralis
        if (name !== 'Unknown' && symbol !== 'Unknown') {
          return {
            address: contractAddress,
            name,
            symbol,
            decimals,
            totalSupply,
            price,
            marketCap,
          };
        }
      } catch (moralisError) {
        console.log('Moralis API error, falling back to other methods:', moralisError);
      }
    }

    // Fallback: Try DexScreener
    try {
      const pairs = await getDexScreenerData(contractAddress, chainId);
      if (pairs.length > 0) {
        const mainPair = pairs[0];
        name = mainPair.baseToken?.name || name;
        symbol = mainPair.baseToken?.symbol || symbol;
      }
    } catch (error) {
      console.log('DexScreener data not available, falling back to contract call');
    }

    // If still unknown, try direct contract call using standard ERC20 ABI
    if (name === 'Unknown' || symbol === 'Unknown') {
      const ERC20_ABI = [
        'function name() view returns (string)',
        'function symbol() view returns (string)',
        'function decimals() view returns (uint8)',
        'function totalSupply() view returns (uint256)',
      ];

      try {
        const contract = new ethers.Contract(contractAddress, ERC20_ABI, provider);
        
        if (name === 'Unknown') {
          try {
            name = await contract.name();
          } catch (e) {
            console.log('Could not fetch name from contract');
          }
        }
        
        if (symbol === 'Unknown') {
          try {
            symbol = await contract.symbol();
          } catch (e) {
            console.log('Could not fetch symbol from contract');
          }
        }
        
        try {
          const dec = await contract.decimals();
          decimals = dec.toString();
        } catch (e) {
          console.log('Could not fetch decimals from contract');
        }

        try {
          const supply = await contract.totalSupply();
          const dec = parseInt(decimals);
          totalSupply = ethers.formatUnits(supply, dec);
        } catch (e) {
          console.log('Could not fetch total supply from contract');
        }
      } catch (error) {
        console.error('Error reading contract directly:', error);
      }
    }

    // Get token supply from blockchain explorer as final fallback
    if (totalSupply === '0') {
      try {
        const supplyResponse = await axios.get(chainConfig.apiUrl, {
          params: {
            module: 'stats',
            action: 'tokensupply',
            contractaddress: contractAddress,
            apikey: EVM_API_KEY,
          },
          timeout: 5000,
        });
        
        const result = supplyResponse.data.result;
        if (result && !result.includes('deprecated') && !result.includes('error')) {
          totalSupply = result;
        }
      } catch (error) {
        console.log('Could not fetch total supply from explorer');
      }
    }

    return {
      address: contractAddress,
      name,
      symbol,
      decimals,
      totalSupply,
      price,
      marketCap,
    };
  } catch (error) {
    console.error('Error fetching token info:', error);
    throw error;
  }
}

/**
 * Get chain-specific holder API URL (token holder list requires chain-specific endpoints)
 */
function getChainSpecificHolderApiUrl(chainId: ChainId): string {
  const holderApiUrls: Record<ChainId, string> = {
    ethereum: 'https://api.etherscan.io/api',
    base: 'https://api.basescan.org/api',
    bnb: 'https://api.bscscan.com/api',
    optimism: 'https://api-optimistic.etherscan.io/api',
    arbitrum: 'https://api.arbiscan.io/api',
    polygon: 'https://api.polygonscan.com/api',
    solana: 'https://api.helius.xyz', // Placeholder for Solana
  };
  return holderApiUrls[chainId];
}

/**
 * Get token holder information
 */
export async function getTokenHolders(
  contractAddress: string,
  chainId: ChainId = 'ethereum'
): Promise<TokenHolder[]> {
  try {
    // Try V2 unified endpoint first
    const v2Response = await axios.get('https://api.etherscan.io/v2/api', {
      params: {
        chainid: getChainId(chainId),
        module: 'token',
        action: 'tokenholderlist',
        contractaddress: contractAddress,
        page: 1,
        offset: 100,
        apikey: EVM_API_KEY,
      },
    });

    if (v2Response.data.status === '1' && v2Response.data.result) {
      return v2Response.data.result.map((holder: any) => ({
        address: holder.TokenHolderAddress,
        balance: holder.TokenHolderQuantity,
        percentage: (parseFloat(holder.TokenHolderQuantity) / 100).toFixed(2),
      }));
    }
    
    // If V2 fails with API Pro error, throw specific error
    if (v2Response.data.message && v2Response.data.message.includes('API Pro')) {
      throw new Error('API_PRO_REQUIRED');
    }

    // Fallback: Try to get holders from token transfers (less accurate but works with free API)
    const transfersResponse = await axios.get('https://api.etherscan.io/v2/api', {
      params: {
        chainid: getChainId(chainId),
        module: 'account',
        action: 'tokentx',
        contractaddress: contractAddress,
        page: 1,
        offset: 100,
        sort: 'desc',
        apikey: EVM_API_KEY,
      },
    });

    if (transfersResponse.data.status === '1' && transfersResponse.data.result) {
      // Aggregate holders from recent transfers
      const holderMap = new Map<string, number>();
      
      for (const tx of transfersResponse.data.result) {
        const to = tx.to.toLowerCase();
        const value = parseFloat(tx.value);
        
        if (value > 0 && to !== '0x0000000000000000000000000000000000000000') {
          holderMap.set(to, (holderMap.get(to) || 0) + value);
        }
      }

      // Convert to array and sort by balance
      const holders = Array.from(holderMap.entries())
        .map(([address, balance]) => ({
          address,
          balance: balance.toString(),
          percentage: '0', // Will be calculated later
        }))
        .sort((a, b) => parseFloat(b.balance) - parseFloat(a.balance))
        .slice(0, 50);

      return holders;
    }

    return [];
  } catch (error: any) {
    if (error.message === 'API_PRO_REQUIRED') {
      throw error;
    }
    console.error('Error fetching token holders:', error);
    return [];
  }
}

// Helper function to get numeric chain ID
function getChainId(chainId: ChainId): number {
  const chainIds: Record<ChainId, number> = {
    ethereum: 1,
    base: 8453,
    bnb: 56,
    optimism: 10,
    arbitrum: 42161,
    polygon: 137,
    solana: 900000001, // Solana mainnet-beta chain ID
  };
  return chainIds[chainId];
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
 * Map chain IDs to DexScreener chain identifiers
 */
const DEXSCREENER_CHAIN_MAP: Record<ChainId, string> = {
  ethereum: 'ethereum',
  base: 'base',
  bnb: 'bsc',
  optimism: 'optimism',
  arbitrum: 'arbitrum',
  polygon: 'polygon',
  solana: 'solana',
};

/**
 * Get token data from DexScreener
 */
async function getDexScreenerData(contractAddress: string, chainId: ChainId) {
  try {
    const dexChainId = DEXSCREENER_CHAIN_MAP[chainId];
    const response = await axios.get(
      `https://api.dexscreener.com/latest/dex/tokens/${contractAddress}`,
      {
        timeout: 10000,
      }
    );

    if (response.data?.pairs && response.data.pairs.length > 0) {
      // Find pairs for the correct chain
      const chainPairs = response.data.pairs.filter(
        (pair: any) => pair.chainId?.toLowerCase() === dexChainId.toLowerCase()
      );

      // If no chain-specific pairs found, use all pairs
      return chainPairs.length > 0 ? chainPairs : response.data.pairs;
    }

    return [];
  } catch (error) {
    console.error('Error fetching DexScreener data:', error);
    return [];
  }
}

/**
 * Get token price from DEX using DexScreener API
 */
export async function getTokenPrice(
  contractAddress: string,
  chainId: ChainId = 'ethereum'
): Promise<{ price: string; priceChange24h: string }> {
  try {
    const pairs = await getDexScreenerData(contractAddress, chainId);

    if (pairs.length === 0) {
      return {
        price: 'N/A',
        priceChange24h: 'N/A',
      };
    }

    // Get the pair with highest liquidity
    const mainPair = pairs.reduce((best: any, current: any) => {
      const bestLiq = parseFloat(best.liquidity?.usd || '0');
      const currentLiq = parseFloat(current.liquidity?.usd || '0');
      return currentLiq > bestLiq ? current : best;
    }, pairs[0]);

    const price = mainPair.priceUsd || '0';
    const priceChange24h = mainPair.priceChange?.h24 || '0';

    return {
      price: parseFloat(price).toFixed(6),
      priceChange24h: parseFloat(priceChange24h).toFixed(2),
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
 * Get liquidity metrics for a token from DexScreener
 */
export async function getLiquidityMetrics(
  contractAddress: string,
  chainId: ChainId = 'ethereum'
): Promise<LiquidityMetrics> {
  try {
    const pairs = await getDexScreenerData(contractAddress, chainId);

    if (pairs.length === 0) {
      return {
        totalLiquidity: 'N/A',
        liquidityPairs: [],
      };
    }

    let totalLiquidity = 0;
    const liquidityPairs = pairs
      .map((pair: any) => {
        const liquidity = parseFloat(pair.liquidity?.usd || '0');
        totalLiquidity += liquidity;

        return {
          dex: pair.dexId || 'Unknown',
          pair: `${pair.baseToken?.symbol || 'TOKEN'}/${pair.quoteToken?.symbol || 'USD'}`,
          liquidity: liquidity > 0 ? `$${liquidity.toLocaleString()}` : 'N/A',
          volume24h: pair.volume?.h24 
            ? `$${parseFloat(pair.volume.h24).toLocaleString()}` 
            : 'N/A',
        };
      })
      .filter((pair: any) => parseFloat(pair.liquidity.replace(/[$,]/g, '')) > 0)
      .sort((a: any, b: any) => {
        const aLiq = parseFloat(a.liquidity.replace(/[$,]/g, ''));
        const bLiq = parseFloat(b.liquidity.replace(/[$,]/g, ''));
        return bLiq - aLiq;
      })
      .slice(0, 5); // Top 5 pairs by liquidity

    return {
      totalLiquidity: totalLiquidity > 0 ? `$${totalLiquidity.toLocaleString()}` : 'N/A',
      liquidityPairs,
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
