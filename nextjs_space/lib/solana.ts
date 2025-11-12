
/**
 * Solana blockchain utility functions using Helius API
 */

const HELIUS_API_KEY = process.env.HELIUS_API_KEY;
const HELIUS_RPC_URL = `https://mainnet.helius-rpc.com/?api-key=${HELIUS_API_KEY}`;

// Solana native token (SOL) mint address
const SOL_MINT = 'So11111111111111111111111111111111111111112';

/**
 * Fetch SOL balance for a wallet address
 */
export async function getSolanaBalance(address: string): Promise<number> {
  try {
    const response = await fetch(HELIUS_RPC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'getBalance',
        params: [address],
      }),
      cache: 'no-store',
    });

    const data = await response.json();
    
    if (data.error) {
      console.error('Helius getBalance error:', data.error);
      throw new Error(data.error.message || 'Failed to fetch SOL balance');
    }

    // Convert lamports to SOL (1 SOL = 1e9 lamports)
    const solBalance = data.result?.value ? data.result.value / 1e9 : 0;
    return solBalance;
  } catch (error) {
    console.error('Error fetching SOL balance:', error);
    throw error;
  }
}

/**
 * Fetch SPL token balances for a wallet address
 */
export async function getSolanaTokenBalances(address: string) {
  try {
    const response = await fetch(HELIUS_RPC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'getTokenAccountsByOwner',
        params: [
          address,
          { programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA' },
          { encoding: 'jsonParsed' },
        ],
      }),
      cache: 'no-store',
    });

    const data = await response.json();

    if (data.error) {
      console.error('Helius getTokenAccountsByOwner error:', data.error);
      throw new Error(data.error.message || 'Failed to fetch token balances');
    }

    const tokenAccounts = data.result?.value || [];
    
    // Fetch metadata for each token
    const tokens = await Promise.all(
      tokenAccounts.map(async (account: any) => {
        const parsedInfo = account.account.data.parsed.info;
        const mint = parsedInfo.mint;
        const balance = parsedInfo.tokenAmount.uiAmount;
        const decimals = parsedInfo.tokenAmount.decimals;

        // Skip zero balance tokens
        if (balance === 0) return null;

        // Fetch token metadata
        const metadata = await getTokenMetadata(mint);

        return {
          address: mint,
          contractAddress: mint, // Add for compatibility with EVM tokens
          name: metadata.name || 'Unknown Token',
          symbol: metadata.symbol || 'UNKNOWN',
          balance: (balance * Math.pow(10, decimals)).toString(),
          balanceFormatted: balance.toFixed(6), // Add formatted balance
          decimals,
          logo: metadata.image || null,
          thumbnail: metadata.image || null, // Add for compatibility
          price: metadata.price ? metadata.price.toString() : null,
          usdValue: metadata.price ? (balance * metadata.price).toFixed(2) : null,
          value: metadata.price ? (balance * metadata.price).toFixed(2) : null, // Keep for backward compatibility
        };
      })
    );

    return tokens.filter((token) => token !== null);
  } catch (error) {
    console.error('Error fetching Solana token balances:', error);
    throw error;
  }
}

/**
 * Fetch token metadata and price from DexScreener (primary) with Helius fallback
 */
async function getTokenMetadata(mintAddress: string) {
  // Try DexScreener first - it has comprehensive data for most tokens
  try {
    const response = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${mintAddress}`, {
      headers: { 'Accept': 'application/json' },
      cache: 'no-store'
    });

    if (response.ok) {
      const data = await response.json();
      
      if (data.pairs && data.pairs.length > 0) {
        // Get the most liquid pair (usually first)
        const pair = data.pairs[0];
        const baseToken = pair.baseToken;
        
        console.log(`Token metadata from DexScreener for ${mintAddress}:`, {
          name: baseToken.name,
          symbol: baseToken.symbol,
          price: pair.priceUsd
        });

        return {
          name: baseToken.name || 'Unknown',
          symbol: baseToken.symbol || 'UNKNOWN',
          image: pair.info?.imageUrl || null,
          price: pair.priceUsd ? parseFloat(pair.priceUsd) : null,
        };
      }
    }
  } catch (error) {
    console.error('DexScreener API error for token metadata:', error);
  }

  // Fallback to Helius API
  try {
    const response = await fetch(`https://api.helius.xyz/v0/token-metadata?api-key=${HELIUS_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mintAccounts: [mintAddress],
        includeOffChain: true,
        disableCache: false,
      }),
    });

    const data = await response.json();
    
    if (!data || data.length === 0) {
      return { name: null, symbol: null, image: null, price: null };
    }

    const metadata = data[0];
    const offChainData = metadata.offChainData || {};

    // Fetch price from Jupiter or other sources as fallback
    const price = await getTokenPrice(mintAddress);

    console.log(`Token metadata from Helius for ${mintAddress}:`, {
      name: offChainData.name || metadata.onChainData?.name,
      symbol: offChainData.symbol || metadata.onChainData?.symbol,
      price
    });

    return {
      name: offChainData.name || metadata.onChainData?.name || 'Unknown',
      symbol: offChainData.symbol || metadata.onChainData?.symbol || 'UNKNOWN',
      image: offChainData.image || null,
      price,
    };
  } catch (error) {
    console.error('Error fetching token metadata from Helius:', error);
    return { name: null, symbol: null, image: null, price: null };
  }
}

/**
 * Fetch token price from multiple sources with fallbacks
 */
async function getTokenPrice(mintAddress: string): Promise<number | null> {
  // Try DexScreener first - most reliable for DEX-traded tokens
  try {
    const response = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${mintAddress}`, {
      headers: { 'Accept': 'application/json' },
      cache: 'no-store'
    });
    
    if (response.ok) {
      const data = await response.json();
      if (data.pairs && data.pairs.length > 0) {
        const pair = data.pairs[0];
        if (pair.priceUsd) {
          const price = parseFloat(pair.priceUsd);
          console.log(`Token price from DexScreener for ${mintAddress}:`, price);
          return price;
        }
      }
    }
  } catch (error) {
    console.error('DexScreener API error for token price:', error);
  }

  // Try Jupiter API as fallback
  try {
    const response = await fetch(`https://price.jup.ag/v6/price?ids=${mintAddress}`, {
      headers: { 'Accept': 'application/json' },
      cache: 'no-store'
    });
    
    if (response.ok) {
      const data = await response.json();
      if (data.data && data.data[mintAddress]) {
        const price = data.data[mintAddress].price;
        if (price && price > 0) {
          console.log(`Token price from Jupiter for ${mintAddress}:`, price);
          return price;
        }
      }
    }
  } catch (error) {
    console.error('Jupiter API error for token price:', error);
  }

  // Try CoinGecko as last fallback for popular tokens
  try {
    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/token_price/solana?contract_addresses=${mintAddress}&vs_currencies=usd`,
      {
        headers: { 'Accept': 'application/json' },
        cache: 'no-store'
      }
    );
    
    if (response.ok) {
      const data = await response.json();
      if (data[mintAddress.toLowerCase()]?.usd) {
        const price = data[mintAddress.toLowerCase()].usd;
        console.log(`Token price from CoinGecko for ${mintAddress}:`, price);
        return price;
      }
    }
  } catch (error) {
    console.error('CoinGecko API error for token price:', error);
  }

  console.log(`No price found for token ${mintAddress}`);
  return null;
}

/**
 * Fetch SOL price in USD from multiple sources
 */
export async function getSolPrice(): Promise<number> {
  // Try CoinGecko first (most reliable)
  try {
    const response = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd',
      {
        headers: { 'Accept': 'application/json' },
        cache: 'no-store'
      }
    );
    
    if (response.ok) {
      const data = await response.json();
      if (data.solana?.usd) {
        const price = data.solana.usd;
        console.log('✅ SOL price from CoinGecko:', price);
        return price;
      }
    }
  } catch (error) {
    console.error('❌ CoinGecko API error for SOL price:', error);
  }

  // Try Binance as fallback
  try {
    const response = await fetch('https://api.binance.com/api/v3/ticker/price?symbol=SOLUSDT', {
      headers: { 'Accept': 'application/json' },
      cache: 'no-store'
    });
    
    if (response.ok) {
      const data = await response.json();
      if (data.price) {
        const price = parseFloat(data.price);
        console.log('✅ SOL price from Binance:', price);
        return price;
      }
    }
  } catch (error) {
    console.error('❌ Binance API error for SOL price:', error);
  }

  // Try Kraken as third fallback
  try {
    const response = await fetch('https://api.kraken.com/0/public/Ticker?pair=SOLUSD', {
      headers: { 'Accept': 'application/json' },
      cache: 'no-store'
    });
    
    if (response.ok) {
      const data = await response.json();
      if (data.result?.SOLUSD?.c?.[0]) {
        const price = parseFloat(data.result.SOLUSD.c[0]);
        console.log('✅ SOL price from Kraken:', price);
        return price;
      }
    }
  } catch (error) {
    console.error('❌ Kraken API error for SOL price:', error);
  }

  console.error('⚠️ Failed to fetch SOL price from all sources, using fallback price of $150');
  // Return a reasonable fallback price instead of 0 to prevent $0 portfolio values
  return 150; // Conservative fallback price
}

/**
 * Fetch token transfers (buys/sells) for a wallet address - for watchlist alerts
 */
export async function getSolanaTokenTransfers(address: string, limit: number = 30) {
  try {
    const response = await fetch(`https://api.helius.xyz/v0/addresses/${address}/transactions?api-key=${HELIUS_API_KEY}&limit=${limit}`, {
      headers: { 'Accept': 'application/json' },
      cache: 'no-store'
    });

    if (!response.ok) {
      throw new Error('Failed to fetch Solana token transfers');
    }

    const transactions = await response.json();
    
    // Transform to match EVM format for consistency
    const transfers: any[] = [];
    
    for (const tx of transactions) {
      if (tx.type === 'SWAP' || tx.type === 'TOKEN_TRANSFER') {
        const tokenTransfers = tx.tokenTransfers || [];
        
        for (const transfer of tokenTransfers) {
          const isBuy = transfer.toUserAccount === address;
          const isSell = transfer.fromUserAccount === address;
          
          if (isBuy || isSell) {
            transfers.push({
              hash: tx.signature,
              uniqueId: tx.signature,
              from: transfer.fromUserAccount || '',
              to: transfer.toUserAccount || '',
              direction: isBuy ? 'IN' : 'OUT',
              asset: transfer.tokenSymbol || transfer.mint,
              value: transfer.tokenAmount || 0,
              valueFormatted: String(transfer.tokenAmount || 0), // Already human-readable
              rawContract: {
                address: transfer.mint,
                decimal: transfer.decimals || 9
              },
              metadata: {
                blockTimestamp: tx.timestamp ? new Date(tx.timestamp * 1000).toISOString() : new Date().toISOString()
              },
              timestamp: tx.timestamp || Math.floor(Date.now() / 1000)
            });
          }
        }
      }
    }
    
    return transfers;
  } catch (error) {
    console.error('Error fetching Solana token transfers:', error);
    return [];
  }
}

/**
 * Fetch transaction history for a wallet address
 */
export async function getSolanaTransactions(address: string, limit: number = 20) {
  try {
    const response = await fetch(HELIUS_RPC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'getSignaturesForAddress',
        params: [address, { limit }],
      }),
      cache: 'no-store',
    });

    const data = await response.json();

    if (data.error) {
      console.error('Helius getSignaturesForAddress error:', data.error);
      throw new Error(data.error.message || 'Failed to fetch transactions');
    }

    const signatures = data.result || [];

    // Fetch detailed transaction info for each signature
    const transactions = await Promise.all(
      signatures.map(async (sig: any) => {
        try {
          const txResponse = await fetch(HELIUS_RPC_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jsonrpc: '2.0',
              id: 1,
              method: 'getTransaction',
              params: [sig.signature, { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0 }],
            }),
            cache: 'no-store',
          });

          const txData = await txResponse.json();
          const tx = txData.result;

          if (!tx) return null;

          // Parse transaction details
          const blockTime = tx.blockTime;
          const fee = tx.meta?.fee || 0;
          const status = tx.meta?.err ? 'Failed' : 'Success';

          // Extract transfer information
          let value = '0';
          let type = 'Unknown';
          let from = '';
          let to = '';

          // Check for SOL transfers
          const preBalances = tx.meta?.preBalances || [];
          const postBalances = tx.meta?.postBalances || [];
          const accountKeys = tx.transaction?.message?.accountKeys || [];

          if (preBalances.length > 0 && postBalances.length > 0) {
            for (let i = 0; i < accountKeys.length; i++) {
              const account = accountKeys[i];
              const accountPubkey = typeof account === 'string' ? account : account.pubkey;
              
              if (accountPubkey === address) {
                const diff = (postBalances[i] - preBalances[i]) / 1e9;
                if (diff !== 0) {
                  value = Math.abs(diff).toString();
                  type = diff > 0 ? 'Receive' : 'Send';
                  from = diff < 0 ? address : accountKeys[0].pubkey || accountKeys[0];
                  to = diff > 0 ? address : accountKeys[1]?.pubkey || accountKeys[1] || '';
                }
                break;
              }
            }
          }

          return {
            hash: sig.signature,
            from,
            to,
            value: value,
            valueInEth: value, // Add for compatibility with wallet page (represents SOL, not ETH)
            timestamp: blockTime ? new Date(blockTime * 1000).toISOString() : new Date().toISOString(),
            blockNumber: '0', // Solana doesn't have block numbers in the same way
            gas: fee.toString(),
            gasPrice: '0',
            status: status.toLowerCase(),
            type,
            fee: (fee / 1e9).toString(),
          };
        } catch (error) {
          console.error('Error fetching transaction details:', error);
          return null;
        }
      })
    );

    return transactions.filter((tx) => tx !== null);
  } catch (error) {
    console.error('Error fetching Solana transactions:', error);
    throw error;
  }
}

/**
 * Fetch token info for a Solana token
 */
export async function getSolanaTokenInfo(mintAddress: string) {
  try {
    // Fetch token metadata
    const metadataResponse = await fetch(`https://api.helius.xyz/v0/token-metadata?api-key=${HELIUS_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mintAccounts: [mintAddress],
        includeOffChain: true,
        disableCache: false,
      }),
    });

    const metadataData = await metadataResponse.json();

    if (!metadataData || metadataData.length === 0) {
      throw new Error('Token not found');
    }

    const metadata = metadataData[0];
    const offChainData = metadata.offChainData || {};
    const onChainData = metadata.onChainData || {};

    // Fetch supply info
    const supplyResponse = await fetch(HELIUS_RPC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'getTokenSupply',
        params: [mintAddress],
      }),
      cache: 'no-store',
    });

    const supplyData = await supplyResponse.json();
    const supply = supplyData.result?.value?.uiAmount || 0;
    const decimals = supplyData.result?.value?.decimals || 0;

    // Fetch price
    const price = await getTokenPrice(mintAddress);

    return {
      address: mintAddress,
      name: offChainData.name || onChainData.name || 'Unknown Token',
      symbol: offChainData.symbol || onChainData.symbol || 'UNKNOWN',
      decimals,
      totalSupply: supply.toString(),
      price: price || 0,
      logo: offChainData.image || null,
      description: offChainData.description || null,
    };
  } catch (error) {
    console.error('Error fetching Solana token info:', error);
    throw error;
  }
}

/**
 * Analyze a Solana token for risk factors
 */
export async function analyzeSolanaToken(mintAddress: string) {
  try {
    const tokenInfo = await getSolanaTokenInfo(mintAddress);

    // Fetch token accounts to analyze holder distribution
    const response = await fetch(HELIUS_RPC_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'getTokenLargestAccounts',
        params: [mintAddress],
      }),
      cache: 'no-store',
    });

    const data = await response.json();
    const largestAccounts = data.result?.value || [];

    // Calculate holder distribution
    const totalSupply = parseFloat(tokenInfo.totalSupply);
    const topHolders = largestAccounts.slice(0, 10).map((account: any, index: number) => {
      const balance = account.uiAmount || 0;
      const percentage = totalSupply > 0 ? (balance / totalSupply) * 100 : 0;
      
      return {
        rank: index + 1,
        address: account.address,
        balance: balance.toString(),
        percentage: percentage.toFixed(2),
      };
    });

    // Calculate risk score
    let riskScore = 100;
    const riskFactors = [];

    // Check if top holder owns too much (centralization risk)
    if (topHolders.length > 0 && parseFloat(topHolders[0].percentage) > 50) {
      riskScore -= 30;
      riskFactors.push(`High Concentration: Top holder owns ${topHolders[0].percentage}% of supply`);
    } else if (topHolders.length > 0 && parseFloat(topHolders[0].percentage) > 30) {
      riskScore -= 15;
      riskFactors.push(`Moderate Concentration: Top holder owns ${topHolders[0].percentage}% of supply`);
    }

    // Check if token has liquidity
    if (!tokenInfo.price || tokenInfo.price === 0) {
      riskScore -= 20;
      riskFactors.push('No Price Data: Token has no active trading pairs or liquidity');
    }

    return {
      token: tokenInfo,
      holders: topHolders,
      holderCount: largestAccounts.length,
      riskScore: Math.max(0, riskScore),
      riskFactors,
      liquidity: tokenInfo.price ? tokenInfo.price * totalSupply : 0,
    };
  } catch (error) {
    console.error('Error analyzing Solana token:', error);
    throw error;
  }
}

/**
 * Validate Solana address format
 */
export function isValidSolanaAddress(address: string): boolean {
  // Solana addresses are base58 encoded and typically 32-44 characters
  const base58Regex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
  return base58Regex.test(address);
}
