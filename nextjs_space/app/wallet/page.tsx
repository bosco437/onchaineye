'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/protected-route';
import { usePremium } from '@/hooks/use-premium';
import { Wallet, Search, TrendingUp, Activity, ExternalLink, Copy, Check, Star, Trash2, Plus, Lock, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CHAIN_CONFIGS, ChainId } from '@/lib/ethereum';
import { toast } from 'sonner';

interface WalletData {
  address: string;
  balanceInEth: string;
  usdValue: string;
  ethPrice: number;
}

interface Transaction {
  hash: string;
  from: string;
  to: string;
  valueInEth: string;
  timestamp: string;
  status: string;
}

interface Token {
  contractAddress: string;
  name: string;
  symbol: string;
  decimals: string;
  balance?: string;
  balanceFormatted?: string;
  price?: string;
  usdValue?: string;
}

interface WatchlistItem {
  id: string;
  address: string;
  chain: string;
  name: string | null;
  alertsEnabled: boolean;
  addedAt: string;
  _count: {
    alerts: number;
  };
}

function WalletPageContent() {
  const { data: session } = useSession() || {};
  const router = useRouter();
  const premiumStatus = usePremium();
  const [address, setAddress] = useState('');
  const [selectedChain, setSelectedChain] = useState<ChainId>('ethereum');
  const [walletData, setWalletData] = useState<WalletData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [tokens, setTokens] = useState<Token[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [watchlistLoading, setWatchlistLoading] = useState(false);

  // Fetch watchlist on mount
  useEffect(() => {
    if (session?.user) {
      fetchWatchlist();
    }
  }, [session]);

  // Check if current wallet is in watchlist
  useEffect(() => {
    if (walletData && watchlist.length > 0) {
      const inList = watchlist.some(
        item => item.address.toLowerCase() === walletData.address.toLowerCase() && 
                item.chain === mapChainToEnum(selectedChain)
      );
      setIsInWatchlist(inList);
    } else {
      setIsInWatchlist(false);
    }
  }, [walletData, watchlist, selectedChain]);

  // Clear wallet data when chain changes to force a new search
  useEffect(() => {
    if (walletData) {
      // Only clear if there's existing data and user manually changed chain
      setWalletData(null);
      setTransactions([]);
      setTokens([]);
    }
  }, [selectedChain]);

  const mapChainToEnum = (chainId: ChainId): string => {
    const mapping: Record<ChainId, string> = {
      ethereum: 'ETHEREUM',
      base: 'BASE',
      arbitrum: 'ARBITRUM',
      bnb: 'BSC',
      optimism: 'ETHEREUM',
      polygon: 'ETHEREUM',
      solana: 'SOLANA',
    };
    return mapping[chainId] || 'ETHEREUM';
  };

  const fetchWatchlist = async () => {
    try {
      const response = await fetch('/api/watchlist?type=WALLET');
      if (response.ok) {
        const data = await response.json();
        setWatchlist(data);
      }
    } catch (error) {
      console.error('Error fetching watchlist:', error);
    }
  };

  const addToWatchlist = async () => {
    if (!walletData || !session?.user) {
      toast.error('Please sign in to add wallets to your watchlist');
      return;
    }

    setWatchlistLoading(true);
    try {
      const response = await fetch('/api/watchlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: walletData.address,
          chain: selectedChain,
          type: 'WALLET',
          name: `Wallet ${truncateAddress(walletData.address)}`,
        }),
      });

      if (response.ok) {
        toast.success('Wallet added to watchlist! You\'ll receive alerts for new transactions.');
        await fetchWatchlist();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to add to watchlist');
      }
    } catch (error) {
      toast.error('Failed to add to watchlist');
    } finally {
      setWatchlistLoading(false);
    }
  };

  const removeFromWatchlist = async (id: string) => {
    setWatchlistLoading(true);
    try {
      const response = await fetch(`/api/watchlist?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Wallet removed from watchlist');
        await fetchWatchlist();
      } else {
        toast.error('Failed to remove from watchlist');
      }
    } catch (error) {
      toast.error('Failed to remove from watchlist');
    } finally {
      setWatchlistLoading(false);
    }
  };

  const loadWatchlistWallet = (item: WatchlistItem) => {
    setAddress(item.address);
    const chainMap: Record<string, ChainId> = {
      ETHEREUM: 'ethereum',
      BASE: 'base',
      ARBITRUM: 'arbitrum',
      BSC: 'bnb',
    };
    setSelectedChain(chainMap[item.chain] || 'ethereum');
    // Trigger search after state updates
    setTimeout(() => {
      handleSearch();
    }, 100);
  };

  const handleSearch = async () => {
    if (!address.trim()) {
      setError('Please enter a wallet address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Fetch wallet balance
      const balanceResponse = await fetch(`/api/wallet/balance?address=${address}&chain=${selectedChain}`);
      const balanceData = await balanceResponse.json();

      if (!balanceResponse.ok) {
        throw new Error(balanceData.error || 'Failed to fetch balance');
      }

      setWalletData(balanceData);

      // Fetch transactions
      const txResponse = await fetch(`/api/wallet/transactions?address=${address}&chain=${selectedChain}&limit=20`);
      const txData = await txResponse.json();

      if (txResponse.ok) {
        setTransactions(txData.transactions);
      }

      // Fetch token balances
      const tokensResponse = await fetch(`/api/wallet/tokens?address=${address}&chain=${selectedChain}`);
      const tokensData = await tokensResponse.json();

      if (tokensResponse.ok) {
        setTokens(tokensData.tokens);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to fetch wallet data');
      setWalletData(null);
      setTransactions([]);
      setTokens([]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, identifier: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(identifier);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const truncateAddress = (addr: string | undefined | null) => {
    if (!addr || addr.length < 10) return addr || 'N/A';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const calculatePortfolioValue = () => {
    if (!walletData) return 0;
    
    // Start with native balance value
    let totalValue = parseFloat(walletData.usdValue) || 0;
    
    // Add token values
    tokens.forEach(token => {
      if (token.usdValue) {
        totalValue += parseFloat(token.usdValue);
      }
    });
    
    return totalValue;
  };

  // Show loading while checking premium status
  if (premiumStatus.loading) {
    return (
      <div className="min-h-screen bg-terminal-black flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-terminal-green" />
      </div>
    );
  }

  // Show premium required page if no access
  if (!premiumStatus.hasPremiumAccess) {
    return (
      <div className="min-h-screen bg-terminal-black text-terminal-green pb-24">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Card className="border-2 border-yellow-500 bg-black/80">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <Lock className="h-16 w-16 text-yellow-500" />
              </div>
              <CardTitle className="text-2xl text-yellow-500 font-mono">PREMIUM FEATURE</CardTitle>
              <CardDescription className="text-lg mt-2">
                Wallet Tracker requires a premium subscription
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert className="bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800">
                <AlertDescription className="text-center">
                  <strong>Your free trial has expired.</strong><br />
                  Subscribe to premium to continue tracking wallets across all chains.
                </AlertDescription>
              </Alert>

              <div className="bg-muted p-4 rounded-lg space-y-3">
                <h3 className="font-bold text-center">Premium Benefits</h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>Track any wallet across all supported chains</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>Real-time transaction alerts via Telegram</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>Token balance tracking with USD values</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>Unlimited wallet scans</span>
                  </li>
                </ul>
              </div>

              <Button
                onClick={() => router.push('/premium')}
                className="w-full h-12 text-lg font-bold"
              >
                Subscribe to Premium
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Only 0.02 BNB for 30 days of full access
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-terminal-black text-terminal-green pb-24">
      <div className="container mx-auto px-4 py-8">
        {/* Trial Warning Banner */}
        {premiumStatus.isTrialActive && !premiumStatus.isPremium && (
          <Alert className="mb-6 bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800">
            <AlertDescription className="flex items-center justify-between">
              <div>
                <strong>Free Trial Active:</strong> {premiumStatus.trialMinutesLeft} minutes remaining
              </div>
              <Button
                size="sm"
                onClick={() => router.push('/premium')}
              >
                Subscribe Now
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Header */}
        <div className="mb-8 border-2 border-terminal-green-dark p-6 bg-black/50 shadow-terminal-glow-sm">
          <div className="flex items-center gap-3 mb-2">
            <Wallet className="h-6 w-6 text-terminal-green animate-pulse" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold font-mono tracking-wider break-words">{'>'} WALLET TRACKER</h1>
              <p className="text-terminal-green-dark text-sm font-mono mt-1">Multi-chain wallet monitoring system</p>
            </div>
          </div>
        </div>

        {/* Watchlist Section */}
        {session?.user && watchlist.length > 0 && (
          <Card className="mb-8 border-2 border-terminal-green-dark bg-black/50 shadow-terminal-glow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-terminal-green font-mono">
                    <Star className="h-5 w-5 text-terminal-green" />
                    {'>'} WATCHLIST
                  </CardTitle>
                  <CardDescription className="text-terminal-green-dark font-mono text-sm">
                    Monitored wallets with real-time alerts
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {watchlist.map((item) => (
                  <div
                    key={item.id}
                    className="border-2 border-terminal-green-darker rounded p-4 hover:border-terminal-green hover:shadow-terminal-glow-sm transition-all cursor-pointer bg-black/30"
                    onClick={() => loadWatchlistWallet(item)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <p className="font-semibold mb-1">{item.name || 'Wallet'}</p>
                        <p className="text-xs font-mono text-muted-foreground">
                          {truncateAddress(item.address)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="default"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFromWatchlist(item.id);
                        }}
                        disabled={watchlistLoading}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{item.chain}</Badge>
                      {item._count.alerts > 0 && (
                        <Badge variant="secondary" className="bg-blue-500/10 text-blue-600">
                          {item._count.alerts} alert{item._count.alerts > 1 ? 's' : ''}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search Section */}
        <Card 
          className="mb-8 border-2 border-terminal-green bg-black/50 shadow-terminal-glow backdrop-blur-sm"
        >
          <CardHeader className="space-y-4 pb-6">
            <div className="space-y-3">
              <CardTitle className="text-2xl font-bold font-mono text-terminal-green">{'>'} WALLET SEARCH</CardTitle>
              <CardDescription className="text-base text-terminal-green-dark font-mono">
                Query blockchain for wallet data across supported networks
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 pb-8">
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-terminal-green font-mono">{'>'} SELECT_CHAIN:</label>
                <Select value={selectedChain} onValueChange={(value) => setSelectedChain(value as ChainId)}>
                  <SelectTrigger className="w-full h-14 text-base border-2">
                    <SelectValue placeholder="Select Chain" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CHAIN_CONFIGS).map(([key, config]) => (
                      <SelectItem key={key} value={key} className="text-base py-3">
                        {config.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-terminal-green font-mono">{'>'} WALLET_ADDRESS:</label>
                <Input
                  type="text"
                  placeholder="0x... or Solana address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="h-14 text-base border-2 border-terminal-green bg-black text-terminal-green font-mono focus:shadow-terminal-glow-sm"
                />
              </div>
              <Button 
                onClick={handleSearch} 
                disabled={loading}
                className="w-full h-14 text-base font-bold bg-terminal-white text-black hover:bg-terminal-white-light border-2 border-terminal-white shadow-terminal-glow font-mono"
                size="lg"
              >
                <Search className="h-5 w-5 mr-2" />
                {loading ? 'SCANNING...' : 'EXECUTE SEARCH'}
              </Button>
              {error && (
                <div className="p-4 bg-red-950 border-2 border-red-500 rounded">
                  <p className="text-sm text-red-500 font-mono">ERROR: {error}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Wallet Data Display */}
        {walletData && (
          <>
            {/* Add to Watchlist Button */}
            {session?.user && (
              <div className="mb-6">
                <Button
                  onClick={addToWatchlist}
                  disabled={isInWatchlist || watchlistLoading}
                  variant={isInWatchlist ? "outline" : "default"}
                  size="lg"
                >
                  {isInWatchlist ? (
                    <>
                      <Check className="h-4 w-4 mr-2" />
                      In Watchlist
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4 mr-2" />
                      Add to Watchlist
                    </>
                  )}
                </Button>
                {!isInWatchlist && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Get real-time alerts when this wallet makes transactions
                  </p>
                )}
              </div>
            )}

            {/* Balance Overview */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <Card className="md:col-span-1 border-2 border-terminal-green bg-black/50 shadow-terminal-glow">
                <CardHeader className="pb-3">
                  <CardDescription className="text-terminal-green-dark font-mono text-xs">PORTFOLIO_VALUE</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-terminal-green font-mono">
                    ${calculatePortfolioValue().toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </CardContent>
              </Card>

              <Card className="border-2 border-terminal-green-dark bg-black/50">
                <CardHeader className="pb-3">
                  <CardDescription className="text-terminal-green-dark font-mono text-xs">WALLET_ADDRESS</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-sm break-all">{truncateAddress(walletData.address)}</p>
                    <Button
                      variant="ghost"
                      size="default"
                      onClick={() => copyToClipboard(walletData.address, 'wallet')}
                    >
                      {copiedHash === 'wallet' ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 shadow-lg">
                <CardHeader className="pb-3">
                  <CardDescription>{CHAIN_CONFIGS[selectedChain].nativeCurrency} Balance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-bold">{parseFloat(walletData.balanceInEth).toFixed(4)}</p>
                    <p className="text-muted-foreground">{CHAIN_CONFIGS[selectedChain].nativeCurrency}</p>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    ${parseFloat(walletData.usdValue).toLocaleString()}
                  </p>
                </CardContent>
              </Card>

              <Card className="border-2 shadow-lg">
                <CardHeader className="pb-3">
                  <CardDescription>Token Holdings</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-bold">{tokens.length}</p>
                    <p className="text-muted-foreground">tokens</p>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {tokens.filter(t => t.usdValue).length} with price data
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Transactions & Tokens Tabs */}
            <Tabs defaultValue="transactions" className="w-full">
              <TabsList className="grid w-full grid-cols-2 max-w-md">
                <TabsTrigger value="transactions">
                  <Activity className="h-4 w-4 mr-2" />
                  Transactions ({transactions.length})
                </TabsTrigger>
                <TabsTrigger value="tokens">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Tokens ({tokens.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="transactions" className="mt-6">
                <Card className="border-2 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-xl font-bold">Recent Transactions</CardTitle>
                    <CardDescription>Latest 20 transactions for this wallet</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {transactions.length === 0 ? (
                      <p className="text-center text-muted-foreground py-8">No transactions found</p>
                    ) : (
                      <div className="space-y-4">
                        {transactions.map((tx) => (
                          <div
                            key={tx.hash}
                            className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <Badge variant={tx.status === 'success' ? 'default' : 'destructive'}>
                                  {tx.status}
                                </Badge>
                                <span className="text-sm text-muted-foreground">
                                  {formatDate(tx.timestamp)}
                                </span>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  variant="ghost"
                                  size="default"
                                  onClick={() => copyToClipboard(tx.hash, tx.hash)}
                                >
                                  {copiedHash === tx.hash ? (
                                    <Check className="h-4 w-4 text-green-500" />
                                  ) : (
                                    <Copy className="h-4 w-4" />
                                  )}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="default"
                                  asChild
                                >
                                  <a
                                    href={`${CHAIN_CONFIGS[selectedChain].explorerUrl}/tx/${tx.hash}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <ExternalLink className="h-4 w-4" />
                                  </a>
                                </Button>
                              </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                              <div>
                                <p className="text-muted-foreground mb-1">From</p>
                                <p className="font-mono break-all text-xs sm:text-sm">{truncateAddress(tx.from)}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground mb-1">To</p>
                                <p className="font-mono break-all text-xs sm:text-sm">{truncateAddress(tx.to)}</p>
                              </div>
                            </div>
                            <div className="mt-2">
                              <p className="text-lg font-semibold">
                                {parseFloat(tx.valueInEth).toFixed(6)} {CHAIN_CONFIGS[selectedChain].nativeCurrency}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="tokens" className="mt-6">
                <Card className="border-2 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-xl font-bold">Token Holdings</CardTitle>
                    <CardDescription>ERC-20 tokens held by this wallet</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {tokens.length === 0 ? (
                      <p className="text-center text-muted-foreground py-8">No tokens found</p>
                    ) : (
                      <div className="space-y-3">
                        {tokens.map((token) => (
                          <div
                            key={token.contractAddress}
                            className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 min-w-0">
                                <div className="mb-3">
                                  <p className="font-semibold text-lg mb-1 break-words">{token.name}</p>
                                  <p className="text-sm text-muted-foreground mb-2">{token.symbol}</p>
                                  <p className="text-xs font-mono text-muted-foreground break-all">
                                    {truncateAddress(token.contractAddress)}
                                  </p>
                                </div>
                                {token.balanceFormatted && (
                                  <div className="space-y-2">
                                    <div className="flex items-baseline gap-2">
                                      <p className="text-xl font-bold">
                                        {parseFloat(token.balanceFormatted).toLocaleString()} {token.symbol}
                                      </p>
                                    </div>
                                    {token.usdValue && (
                                      <div className="flex items-baseline gap-2">
                                        <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                                          ${parseFloat(token.usdValue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </p>
                                        {token.price && (
                                          <p className="text-sm text-muted-foreground">
                                            @ ${parseFloat(token.price).toFixed(6)}
                                          </p>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                              <div className="flex flex-col gap-2 flex-shrink-0">
                                <Button
                                  variant="ghost"
                                  size="default"
                                  onClick={() => copyToClipboard(token.contractAddress, token.contractAddress)}
                                >
                                  {copiedHash === token.contractAddress ? (
                                    <Check className="h-4 w-4 text-green-500" />
                                  ) : (
                                    <Copy className="h-4 w-4" />
                                  )}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="default"
                                  asChild
                                >
                                  <a
                                    href={`${CHAIN_CONFIGS[selectedChain].explorerUrl}/token/${token.contractAddress}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    <ExternalLink className="h-4 w-4" />
                                  </a>
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        )}

        {/* Empty State */}
        {!walletData && !loading && (
          <Card className="border-2 shadow-lg">
            <CardContent className="py-12">
              <div className="text-center">
                <Wallet className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Wallet Loaded</h3>
                <p className="text-muted-foreground">
                  Enter an Ethereum wallet address above to view its details
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function WalletPage() {
  return (
    <ProtectedRoute>
      <WalletPageContent />
    </ProtectedRoute>
  );
}
