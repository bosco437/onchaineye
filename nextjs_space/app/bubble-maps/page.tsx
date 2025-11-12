
'use client';

import { useState } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Search, TrendingUp, Users, Wallet } from 'lucide-react';
import { CHAIN_CONFIGS } from '@/lib/ethereum';
import dynamic from 'next/dynamic';

const BubbleChart = dynamic(() => import('@/components/bubble-chart'), { ssr: false });

interface HolderBubble {
  address: string;
  balance: string;
  percentage: number;
  value: number;
  label: string;
}

interface TokenData {
  name: string;
  symbol: string;
  totalSupply: string;
  holders: HolderBubble[];
  chain: string;
}

function BubbleMapsPageContent() {
  const [contractAddress, setContractAddress] = useState('');
  const [chain, setChain] = useState('ethereum');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tokenData, setTokenData] = useState<TokenData | null>(null);

  const handleAnalyze = async () => {
    if (!contractAddress.trim()) {
      setError('Please enter a contract address');
      return;
    }

    setLoading(true);
    setError('');
    setTokenData(null);

    try {
      const response = await fetch(
        `/api/bubble-maps/holders?address=${contractAddress}&chain=${chain}`
      );

      const data = await response.json();
      
      if (!response.ok) {
        // Handle API Pro requirement specifically
        if (data.errorType === 'API_PRO_REQUIRED') {
          setError(`${data.error}\n\n${data.suggestion}\n\nNote: Using fallback method with recent transfer data instead.`);
        } else {
          throw new Error(data.error || 'Failed to fetch holder data');
        }
        return;
      }

      setTokenData(data);
      
      // Show note if using fallback data
      if (data.note) {
        setError(`ℹ️  ${data.note}`);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load bubble map data');
    } finally {
      setLoading(false);
    }
  };

  const chainConfig = CHAIN_CONFIGS[chain as keyof typeof CHAIN_CONFIGS];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-12 px-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent break-words">
            Token Holder Bubble Maps
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Visualize token holder distribution with interactive bubble charts. Larger bubbles represent larger holdings.
          </p>
        </div>

        {/* Search Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Analyze Token Holders
            </CardTitle>
            <CardDescription>
              Enter a token contract address to visualize holder distribution
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <label className="text-sm font-medium">Blockchain Network</label>
                <Select value={chain} onValueChange={setChain}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(CHAIN_CONFIGS).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        {config.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <label className="text-sm font-medium">Token Contract Address</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="0x..."
                    value={contractAddress}
                    onChange={(e) => setContractAddress(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
                    className="flex-1 h-12 text-base"
                  />
                  <Button 
                    onClick={handleAnalyze} 
                    disabled={loading}
                    size="lg"
                    className="px-8"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Loading
                      </>
                    ) : (
                      <>
                        <Search className="mr-2 h-4 w-4" />
                        Analyze
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {error && (
              <Alert variant={error.startsWith('ℹ️') ? 'default' : 'destructive'} className="mt-4">
                <AlertDescription className="whitespace-pre-line">{error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        {tokenData && (
          <>
            {/* Token Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <Card className="border-2 shadow-lg">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Token</p>
                      <p className="text-2xl font-bold">{tokenData.name}</p>
                      <p className="text-sm text-muted-foreground">{tokenData.symbol}</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 shadow-lg">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Total Holders</p>
                      <p className="text-2xl font-bold">{tokenData.holders.length}</p>
                      <p className="text-sm text-muted-foreground">Unique Addresses</p>
                    </div>
                    <Users className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-2 shadow-lg">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Network</p>
                      <p className="text-2xl font-bold">{chainConfig?.name || chain}</p>
                      <p className="text-sm text-muted-foreground">{chainConfig?.nativeCurrency || 'Network'}</p>
                    </div>
                    <Wallet className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Bubble Chart */}
            <Card className="border-2 shadow-lg">
              <CardHeader>
                <CardTitle>Holder Distribution Visualization</CardTitle>
                <CardDescription>
                  Bubble size represents token holding percentage. Hover for details.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[600px]">
                  <BubbleChart data={tokenData.holders} tokenSymbol={tokenData.symbol} />
                </div>
              </CardContent>
            </Card>

            {/* Holder Table */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle>Top Token Holders</CardTitle>
                <CardDescription>
                  Detailed breakdown of largest token holders
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-semibold">Rank</th>
                        <th className="text-left py-3 px-4 font-semibold">Address</th>
                        <th className="text-right py-3 px-4 font-semibold">Balance</th>
                        <th className="text-right py-3 px-4 font-semibold">Percentage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tokenData.holders.map((holder, index) => (
                        <tr key={holder.address} className="border-b hover:bg-muted/50">
                          <td className="py-3 px-4">#{index + 1}</td>
                          <td className="py-3 px-4">
                            <a
                              href={`${chainConfig?.explorerUrl}/address/${holder.address}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline font-mono text-sm"
                            >
                              {holder.address.slice(0, 6)}...{holder.address.slice(-4)}
                            </a>
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-sm">
                            {parseFloat(holder.balance).toLocaleString()} {tokenData.symbol}
                          </td>
                          <td className="py-3 px-4 text-right font-semibold">
                            {holder.percentage.toFixed(2)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Info Section */}
        {!tokenData && !loading && (
          <Card className="border-2 shadow-lg">
            <CardHeader>
              <CardTitle>How Bubble Maps Work</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <div className="h-2 w-2 bg-blue-600 rounded-full" />
                    Visualization
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Each bubble represents a token holder. The size of the bubble is proportional to their holding percentage.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <div className="h-2 w-2 bg-green-600 rounded-full" />
                    Distribution Analysis
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Quickly identify concentration of holdings and potential whale addresses.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <div className="h-2 w-2 bg-purple-600 rounded-full" />
                    Multi-Chain Support
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Analyze tokens across Ethereum, BNB Chain, Base, Optimism, Arbitrum, and Polygon.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <div className="h-2 w-2 bg-orange-600 rounded-full" />
                    Interactive
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Hover over bubbles to see detailed holder information and exact percentages.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}


export default function BubbleMapsPage() {
  return (
    <ProtectedRoute>
      <BubbleMapsPageContent />
    </ProtectedRoute>
  );
}
