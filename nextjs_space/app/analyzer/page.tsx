'use client';

import { useState } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { TrendingUp, Search, Copy, Check, ExternalLink, Shield, AlertTriangle, Info, Users, DollarSign, Droplet, BarChart3, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { CHAIN_CONFIGS, ChainId } from '@/lib/ethereum';

interface TokenData {
  address: string;
  name: string;
  symbol: string;
  decimals: string;
  totalSupply: string;
}

interface AnalyticsData {
  holderDistribution: {
    totalHolders: number;
    topHolders: Array<{
      address: string;
      balance: string;
      percentage: string;
    }>;
    concentration: {
      top10: string;
      top20: string;
      top50: string;
    };
  };
  riskAnalysis: {
    contractVerified: boolean;
    isOpenSource: boolean;
    hasProxy: boolean;
    hasMintFunction: boolean;
    hasPauseFunction: boolean;
    isHoneypot: boolean;
    riskLevel: 'low' | 'medium' | 'high';
    riskFactors: string[];
  };
  price: {
    price: string;
    priceChange24h: string;
  };
  liquidity: {
    totalLiquidity: string;
    liquidityPairs: Array<{
      dex: string;
      pair: string;
      liquidity: string;
      volume24h: string;
    }>;
  };
}

function AnalyzerPageContent() {
  const [address, setAddress] = useState('');
  const [selectedChain, setSelectedChain] = useState<ChainId>('ethereum');
  const [tokenData, setTokenData] = useState<TokenData | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [suggestedChains, setSuggestedChains] = useState<string[]>([]);
  const [searchingChains, setSearchingChains] = useState(false);

  const findContractOnChains = async () => {
    if (!address.trim()) return;
    
    setSearchingChains(true);
    setSuggestedChains([]);
    
    try {
      const chains: ChainId[] = ['ethereum', 'base', 'bnb', 'optimism', 'arbitrum', 'polygon'];
      const foundChains: string[] = [];
      
      for (const chain of chains) {
        if (chain === selectedChain) continue; // Skip current chain
        
        try {
          const response = await fetch(`/api/token/info?address=${address}&chain=${chain}`);
          if (response.ok) {
            foundChains.push(CHAIN_CONFIGS[chain].name);
          }
        } catch {
          // Skip chains that error
        }
      }
      
      setSuggestedChains(foundChains);
    } finally {
      setSearchingChains(false);
    }
  };

  const handleSearch = async () => {
    if (!address.trim()) {
      setError('Please enter a token contract address');
      return;
    }

    setLoading(true);
    setError('');
    setTokenData(null);
    setAnalytics(null);
    setSuggestedChains([]);

    try {
      // Fetch token info and analytics in parallel
      const [infoResponse, analyticsResponse] = await Promise.all([
        fetch(`/api/token/info?address=${address}&chain=${selectedChain}`),
        fetch(`/api/token/analytics?address=${address}&chain=${selectedChain}`),
      ]);

      const infoData = await infoResponse.json();
      const analyticsData = await analyticsResponse.json();

      if (!infoResponse.ok) {
        const errorMsg = infoData.error || 'Failed to fetch token information';
        setError(errorMsg);
        
        // If contract doesn't exist, automatically search for it on other chains
        if (errorMsg.includes('does not exist')) {
          await findContractOnChains();
        }
        throw new Error(errorMsg);
      }

      setTokenData(infoData);
      
      if (analyticsResponse.ok) {
        setAnalytics(analyticsData);
      }
    } catch (err: any) {
      // Error is already set above
      setTokenData(null);
      setAnalytics(null);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const truncateAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const formatSupply = (supply: string, decimals: string) => {
    try {
      const divisor = Math.pow(10, parseInt(decimals));
      const formatted = (parseFloat(supply) / divisor).toLocaleString(undefined, {
        maximumFractionDigits: 2,
      });
      return formatted;
    } catch {
      return 'N/A';
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low':
        return 'bg-green-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'high':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'low':
        return <CheckCircle className="h-5 w-5" />;
      case 'medium':
        return <AlertCircle className="h-5 w-5" />;
      case 'high':
        return <XCircle className="h-5 w-5" />;
      default:
        return <Info className="h-5 w-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-terminal-black text-terminal-green pb-24">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 border-2 border-terminal-green-dark p-6 bg-black/50 shadow-terminal-glow-sm">
          <div className="flex items-center gap-3">
            <TrendingUp className="h-6 w-6 text-terminal-green animate-pulse" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold font-mono tracking-wider break-words">{'>'} TOKEN ANALYZER</h1>
              <p className="text-terminal-green-dark text-sm font-mono mt-1">Multi-chain token intelligence system</p>
            </div>
          </div>
        </div>

        {/* Search Section */}
        <Card 
          className="mb-8 border-2 border-terminal-green bg-black/50 shadow-terminal-glow backdrop-blur-sm"
        >
          <CardHeader className="space-y-4 pb-6">
            <div className="space-y-3">
              <CardTitle className="text-2xl font-bold font-mono text-terminal-green">{'>'} TOKEN ANALYSIS</CardTitle>
              <CardDescription className="text-base text-terminal-green-dark font-mono">
                Query blockchain for token metrics and risk assessment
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
              
              {/* CONTRACT ADDRESS INPUT */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-terminal-green font-mono">{'>'} CONTRACT_ADDRESS:</label>
                <Textarea
                  placeholder="0x..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="min-h-[120px] text-base font-mono resize-none border-2 border-terminal-green bg-black text-terminal-green focus:shadow-terminal-glow-sm"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSearch();
                    }
                  }}
                />
              </div>
              
              <Button 
                onClick={handleSearch} 
                disabled={loading}
                className="w-full h-14 text-base font-bold bg-terminal-green text-black hover:bg-terminal-green-light border-2 border-terminal-green shadow-terminal-glow-sm font-mono"
                size="lg"
              >
                <Search className="h-5 w-5 mr-2" />
                {loading ? 'ANALYZING...' : 'EXECUTE ANALYSIS'}
              </Button>
              
              {error && (
                <div className="space-y-3">
                  <div className="p-4 bg-red-950 border-2 border-red-500 rounded">
                    <p className="text-sm text-destructive font-medium">{error}</p>
                  </div>
                  
                  {searchingChains && (
                    <div className="p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        🔍 Searching for this contract on other chains...
                      </p>
                    </div>
                  )}
                  
                  {suggestedChains.length > 0 && (
                    <div className="p-4 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg space-y-2">
                      <p className="text-sm font-medium text-green-900 dark:text-green-100">
                        ✓ Contract found on {suggestedChains.length} other chain{suggestedChains.length > 1 ? 's' : ''}:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {suggestedChains.map((chainName) => (
                          <Badge key={chainName} variant="secondary" className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
                            {chainName}
                          </Badge>
                        ))}
                      </div>
                      <p className="text-xs text-green-700 dark:text-green-300 mt-2">
                        💡 Try selecting one of these chains from the dropdown above and clicking "Analyze Token" again.
                      </p>
                    </div>
                  )}
                  
                  {!searchingChains && suggestedChains.length === 0 && error.includes('does not exist') && (
                    <div className="p-3 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                      <p className="text-sm text-yellow-800 dark:text-yellow-200">
                        ⚠️ This contract was not found on any supported chains. Please verify the contract address.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Token Data Display */}
        {tokenData && (
          <>
            {/* Token Overview */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <Card className="border-2 shadow-lg">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Info className="h-5 w-5 text-primary" />
                    </div>
                    Token Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Name</p>
                    <p className="text-lg font-bold">{tokenData.name}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Symbol</p>
                    <p className="text-lg font-bold">{tokenData.symbol}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Decimals</p>
                    <p className="text-lg font-bold">{tokenData.decimals}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Total Supply</p>
                    <p className="text-lg font-bold">
                      {formatSupply(tokenData.totalSupply, tokenData.decimals)} {tokenData.symbol}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 shadow-lg">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Shield className="h-5 w-5 text-primary" />
                    </div>
                    Contract Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Contract Address</p>
                    <div className="flex items-center justify-between bg-muted p-3 rounded-lg gap-2">
                      <code className="text-xs sm:text-sm font-mono break-all flex-1 min-w-0">{truncateAddress(tokenData.address)}</code>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="default"
                          onClick={() => copyToClipboard(tokenData.address)}
                        >
                          {copied ? (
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
                            href={`${CHAIN_CONFIGS[selectedChain].explorerUrl}/token/${tokenData.address}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Network</p>
                    <Badge variant="outline" className="text-sm">
                      {CHAIN_CONFIGS[selectedChain].name}
                    </Badge>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Token Standard</p>
                    <Badge variant="default" className="text-sm">
                      ERC-20
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Analytics Section */}
            {analytics && (
              <>
                {/* Risk Analysis */}
                <Card className="mb-8">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Risk Analysis
                    </CardTitle>
                    <CardDescription>
                      Security assessment and risk factors for this token
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {/* Risk Level Badge */}
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <div className={`${getRiskColor(analytics.riskAnalysis.riskLevel)} text-white p-2 rounded-lg`}>
                            {getRiskIcon(analytics.riskAnalysis.riskLevel)}
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Risk Level</p>
                            <p className="text-lg font-semibold capitalize">
                              {analytics.riskAnalysis.riskLevel} Risk
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Security Checks */}
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                          {analytics.riskAnalysis.contractVerified ? (
                            <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                          )}
                          <div>
                            <p className="font-medium">Contract Verified</p>
                            <p className="text-sm text-muted-foreground">
                              {analytics.riskAnalysis.contractVerified ? 'Source code verified' : 'Not verified'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                          {analytics.riskAnalysis.isOpenSource ? (
                            <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                          )}
                          <div>
                            <p className="font-medium">Open Source</p>
                            <p className="text-sm text-muted-foreground">
                              {analytics.riskAnalysis.isOpenSource ? 'Code is public' : 'Code not available'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                          {!analytics.riskAnalysis.hasProxy ? (
                            <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                          ) : (
                            <AlertCircle className="h-5 w-5 text-yellow-500 flex-shrink-0" />
                          )}
                          <div>
                            <p className="font-medium">Proxy Pattern</p>
                            <p className="text-sm text-muted-foreground">
                              {analytics.riskAnalysis.hasProxy ? 'Upgradeable contract' : 'Standard contract'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                          {!analytics.riskAnalysis.hasMintFunction ? (
                            <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                          ) : (
                            <AlertCircle className="h-5 w-5 text-yellow-500 flex-shrink-0" />
                          )}
                          <div>
                            <p className="font-medium">Mint Function</p>
                            <p className="text-sm text-muted-foreground">
                              {analytics.riskAnalysis.hasMintFunction ? 'Can mint new tokens' : 'No minting'}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Risk Factors */}
                      {analytics.riskAnalysis.riskFactors.length > 0 && (
                        <div>
                          <p className="font-medium mb-2">Risk Factors</p>
                          <div className="space-y-2">
                            {analytics.riskAnalysis.riskFactors.map((factor, index) => (
                              <div key={index} className="flex items-start gap-2 p-2 bg-yellow-50 dark:bg-yellow-950 rounded border border-yellow-200 dark:border-yellow-800">
                                <AlertTriangle className="h-4 w-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                                <p className="text-sm">{factor}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Holder Distribution */}
                <Card className="mb-8">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Holder Distribution
                    </CardTitle>
                    <CardDescription>
                      Token ownership concentration and top holders
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {/* Total Holders */}
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Total Holders</p>
                        <p className="text-2xl font-bold">
                          {analytics.holderDistribution.totalHolders > 0 
                            ? analytics.holderDistribution.totalHolders.toLocaleString()
                            : 'N/A'}
                        </p>
                      </div>

                      {/* Concentration Metrics */}
                      {analytics.holderDistribution.totalHolders > 0 && (
                        <>
                          <div className="space-y-3">
                            <div>
                              <div className="flex justify-between mb-2">
                                <span className="text-sm font-medium">Top 10 Holders</span>
                                <span className="text-sm font-bold">{analytics.holderDistribution.concentration.top10}%</span>
                              </div>
                              <Progress value={parseFloat(analytics.holderDistribution.concentration.top10)} className="h-2" />
                            </div>

                            <div>
                              <div className="flex justify-between mb-2">
                                <span className="text-sm font-medium">Top 20 Holders</span>
                                <span className="text-sm font-bold">{analytics.holderDistribution.concentration.top20}%</span>
                              </div>
                              <Progress value={parseFloat(analytics.holderDistribution.concentration.top20)} className="h-2" />
                            </div>

                            <div>
                              <div className="flex justify-between mb-2">
                                <span className="text-sm font-medium">Top 50 Holders</span>
                                <span className="text-sm font-bold">{analytics.holderDistribution.concentration.top50}%</span>
                              </div>
                              <Progress value={parseFloat(analytics.holderDistribution.concentration.top50)} className="h-2" />
                            </div>
                          </div>

                          {/* Top Holders Table */}
                          {analytics.holderDistribution.topHolders.length > 0 && (
                            <div>
                              <p className="font-medium mb-3">Top Holders</p>
                              <div className="border rounded-lg overflow-x-auto">
                                <table className="w-full min-w-[400px]">
                                  <thead className="bg-muted">
                                    <tr>
                                      <th className="text-left p-3 text-sm font-medium">Rank</th>
                                      <th className="text-left p-3 text-sm font-medium">Address</th>
                                      <th className="text-right p-3 text-sm font-medium">Percentage</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {analytics.holderDistribution.topHolders.slice(0, 10).map((holder, index) => (
                                      <tr key={index} className="border-t">
                                        <td className="p-3">#{index + 1}</td>
                                        <td className="p-3">
                                          <code className="text-xs sm:text-sm font-mono break-all">{truncateAddress(holder.address)}</code>
                                        </td>
                                        <td className="p-3 text-right font-medium whitespace-nowrap">{holder.percentage}%</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}
                        </>
                      )}

                      {analytics.holderDistribution.totalHolders === 0 && (
                        <div className="text-center py-6 text-muted-foreground">
                          <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                          <p>Holder data not available</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Price and Liquidity */}
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  {/* Price Info */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5" />
                        Price Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Current Price</p>
                          <p className="text-2xl font-bold">
                            {analytics.price.price !== 'N/A' && analytics.price.price !== '0.00' 
                              ? `$${analytics.price.price}`
                              : 'N/A'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">24h Change</p>
                          <p className={`text-lg font-semibold ${
                            parseFloat(analytics.price.priceChange24h) > 0 
                              ? 'text-green-500' 
                              : parseFloat(analytics.price.priceChange24h) < 0
                              ? 'text-red-500'
                              : ''
                          }`}>
                            {analytics.price.priceChange24h !== 'N/A' && analytics.price.priceChange24h !== '0.00'
                              ? `${parseFloat(analytics.price.priceChange24h) > 0 ? '+' : ''}${analytics.price.priceChange24h}%`
                              : 'N/A'}
                          </p>
                        </div>
                        
                        {analytics.price.price === '0.00' && (
                          <div className="p-3 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground">
                              Price data integration coming soon. Will support real-time pricing from DEXs.
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Liquidity Info */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Droplet className="h-5 w-5" />
                        Liquidity Metrics
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Total Liquidity</p>
                          <p className="text-2xl font-bold">
                            {analytics.liquidity.totalLiquidity !== 'N/A' && analytics.liquidity.totalLiquidity !== '0'
                              ? `$${parseFloat(analytics.liquidity.totalLiquidity).toLocaleString()}`
                              : 'N/A'}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Liquidity Pairs</p>
                          <p className="text-lg font-semibold">
                            {analytics.liquidity.liquidityPairs.length > 0
                              ? `${analytics.liquidity.liquidityPairs.length} pairs`
                              : 'N/A'}
                          </p>
                        </div>
                        
                        {analytics.liquidity.totalLiquidity === '0' && (
                          <div className="p-3 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground">
                              Liquidity data integration coming soon. Will show DEX pools and trading volumes.
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Explore this token on external platforms</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  <Button variant="outline" asChild>
                    <a
                      href={`${CHAIN_CONFIGS[selectedChain].explorerUrl}/token/${tokenData.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View on Explorer
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a
                      href={`https://www.dextools.io/app/${selectedChain}/pair-explorer/${tokenData.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View on DEXTools
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a
                      href={`https://dexscreener.com/${selectedChain}/${tokenData.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View on DEX Screener
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Empty State */}
        {!tokenData && !loading && (
          <Card>
            <CardContent className="py-16">
              <div className="text-center max-w-md mx-auto">
                <div className="bg-primary/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Ready to Analyze</h3>
                <p className="text-muted-foreground">
                  Paste a token contract address above to get comprehensive analytics including holder distribution, risk analysis, price data, and liquidity metrics.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}


export default function AnalyzerPage() {
  return (
    <ProtectedRoute>
      <AnalyzerPageContent />
    </ProtectedRoute>
  );
}
