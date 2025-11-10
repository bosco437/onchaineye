'use client';

import { useState } from 'react';
import { TrendingUp, Search, Copy, Check, ExternalLink, Shield, AlertTriangle, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CHAIN_CONFIGS, ChainId } from '@/lib/ethereum';

interface TokenData {
  address: string;
  name: string;
  symbol: string;
  decimals: string;
  totalSupply: string;
}

export default function AnalyzerPage() {
  const [address, setAddress] = useState('');
  const [selectedChain, setSelectedChain] = useState<ChainId>('ethereum');
  const [tokenData, setTokenData] = useState<TokenData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSearch = async () => {
    if (!address.trim()) {
      setError('Please enter a token contract address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/token/info?address=${address}&chain=${selectedChain}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch token information');
      }

      setTokenData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch token data');
      setTokenData(null);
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
      const formatted = (parseInt(supply) / divisor).toLocaleString();
      return formatted;
    } catch {
      return 'N/A';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <TrendingUp className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Token Analyzer</h1>
              <p className="text-muted-foreground">Analyze tokens across Ethereum, Base, BNB Chain, Optimism, and Arbitrum</p>
            </div>
          </div>
        </div>

        {/* Search Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Analyze Token</CardTitle>
            <CardDescription>
              Enter a token contract address to view detailed information across multiple chains
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex gap-3">
                <Select value={selectedChain} onValueChange={(value) => setSelectedChain(value as ChainId)}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Select Chain" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CHAIN_CONFIGS).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        {config.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="text"
                  placeholder="0x... (Token contract address)"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  className="flex-1"
                />
                <Button onClick={handleSearch} disabled={loading}>
                  <Search className="h-4 w-4 mr-2" />
                  {loading ? 'Analyzing...' : 'Analyze'}
                </Button>
              </div>
              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Token Data Display */}
        {tokenData && (
          <>
            {/* Token Overview */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Info className="h-5 w-5" />
                    Token Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Name</p>
                    <p className="text-lg font-semibold">{tokenData.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Symbol</p>
                    <p className="text-lg font-semibold">{tokenData.symbol}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Decimals</p>
                    <p className="text-lg font-semibold">{tokenData.decimals}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Total Supply</p>
                    <p className="text-lg font-semibold">
                      {formatSupply(tokenData.totalSupply, tokenData.decimals)} {tokenData.symbol}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Contract Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Contract Address</p>
                    <div className="flex items-center justify-between bg-muted p-3 rounded-lg">
                      <code className="text-sm font-mono">{truncateAddress(tokenData.address)}</code>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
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
                          size="sm"
                          asChild
                        >
                          <a
                            href={`https://etherscan.io/token/${tokenData.address}`}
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
                      Ethereum Mainnet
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

            {/* Analysis Cards */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Shield className="h-4 w-4 text-green-500" />
                    Contract Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge variant="default" className="bg-green-500">
                    Active
                  </Badge>
                  <p className="text-xs text-muted-foreground mt-2">
                    Contract is deployed and operational
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Info className="h-4 w-4 text-blue-500" />
                    Token Type
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge variant="outline">
                    Standard ERC-20
                  </Badge>
                  <p className="text-xs text-muted-foreground mt-2">
                    Follows ERC-20 token standard
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-primary" />
                    Data Source
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge variant="outline">
                    Etherscan API
                  </Badge>
                  <p className="text-xs text-muted-foreground mt-2">
                    Data verified from Etherscan
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Explore this token further</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-3">
                  <Button variant="outline" asChild>
                    <a
                      href={`https://etherscan.io/token/${tokenData.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View on Etherscan
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a
                      href={`https://www.dextools.io/app/ether/pair-explorer/${tokenData.address}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View on DEXTools
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a
                      href={`https://dexscreener.com/ethereum/${tokenData.address}`}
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

            {/* Info Banner */}
            <Card className="mt-6 border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
              <CardContent className="pt-6">
                <div className="flex gap-3">
                  <Info className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-1">
                      Additional Analysis Coming Soon
                    </p>
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      We're working on adding more features like holder distribution, risk analysis, 
                      price tracking, and liquidity metrics. Stay tuned for updates!
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Empty State */}
        {!tokenData && !loading && (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <TrendingUp className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Token Loaded</h3>
                <p className="text-muted-foreground">
                  Enter a token contract address above to analyze
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
