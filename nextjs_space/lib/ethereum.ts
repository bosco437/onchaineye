
import axios from 'axios';
import { ethers } from 'ethers';

const ETHERSCAN_API_KEY = process.env.EVM_API_KEY;
const ETHERSCAN_API_URL = 'https://api.etherscan.io/api';

// Initialize provider
const provider = new ethers.JsonRpcProvider('https://eth.llamarpc.com');

export interface WalletBalance {
  address: string;
  balance: string;
  balanceInEth: string;
  usdValue?: string;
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

/**
 * Get ETH balance for a wallet address
 */
export async function getWalletBalance(address: string): Promise<WalletBalance> {
  try {
    const response = await axios.get(ETHERSCAN_API_URL, {
      params: {
        module: 'account',
        action: 'balance',
        address: address,
        tag: 'latest',
        apikey: ETHERSCAN_API_KEY,
      },
    });

    if (response.data.status === '1') {
      const balanceWei = response.data.result;
      const balanceEth = ethers.formatEther(balanceWei);

      return {
        address,
        balance: balanceWei,
        balanceInEth: balanceEth,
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
 * Get transaction history for a wallet address
 */
export async function getWalletTransactions(
  address: string,
  page: number = 1,
  offset: number = 10
): Promise<Transaction[]> {
  try {
    const response = await axios.get(ETHERSCAN_API_URL, {
      params: {
        module: 'account',
        action: 'txlist',
        address: address,
        startblock: 0,
        endblock: 99999999,
        page: page,
        offset: offset,
        sort: 'desc',
        apikey: ETHERSCAN_API_KEY,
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
 * Get ERC20 token balances for a wallet address
 */
export async function getTokenBalances(address: string): Promise<any[]> {
  try {
    const response = await axios.get(ETHERSCAN_API_URL, {
      params: {
        module: 'account',
        action: 'tokentx',
        address: address,
        page: 1,
        offset: 100,
        sort: 'desc',
        apikey: ETHERSCAN_API_KEY,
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
 * Get token information by contract address
 */
export async function getTokenInfo(contractAddress: string): Promise<TokenInfo> {
  try {
    // Get token supply
    const supplyResponse = await axios.get(ETHERSCAN_API_URL, {
      params: {
        module: 'stats',
        action: 'tokensupply',
        contractaddress: contractAddress,
        apikey: ETHERSCAN_API_KEY,
      },
    });

    // Get contract ABI to read token details
    const abiResponse = await axios.get(ETHERSCAN_API_URL, {
      params: {
        module: 'contract',
        action: 'getabi',
        address: contractAddress,
        apikey: ETHERSCAN_API_KEY,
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
 * Get top token holders
 */
export async function getTokenHolders(contractAddress: string): Promise<TokenHolder[]> {
  try {
    // Note: Etherscan doesn't provide a direct API for top holders
    // This would typically require a paid plan or alternative data source
    // For now, we'll return mock data structure
    
    // In production, you might want to use services like:
    // - Etherscan Pro API
    // - Moralis API
    // - Alchemy API
    // - The Graph
    
    return [];
  } catch (error) {
    console.error('Error fetching token holders:', error);
    throw error;
  }
}

/**
 * Validate Ethereum address
 */
export function isValidAddress(address: string): boolean {
  return ethers.isAddress(address);
}

/**
 * Get ETH price in USD
 */
export async function getEthPrice(): Promise<number> {
  try {
    const response = await axios.get(ETHERSCAN_API_URL, {
      params: {
        module: 'stats',
        action: 'ethprice',
        apikey: ETHERSCAN_API_KEY,
      },
    });

    if (response.data.status === '1') {
      return parseFloat(response.data.result.ethusd);
    }
    return 0;
  } catch (error) {
    console.error('Error fetching ETH price:', error);
    return 0;
  }
}
