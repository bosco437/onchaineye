'use client';

import { useState } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { Shield, Search, AlertTriangle, CheckCircle, XCircle, Info, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CHAIN_CONFIGS, ChainId } from '@/lib/ethereum';
import { Progress } from '@/components/ui/progress';

interface AuditFinding {
  type: string;
  severity: 'Info' | 'Low' | 'Medium' | 'High' | 'Critical';
  title: string;
  description: string;
  detected: boolean;
}

interface AuditResult {
  contractAddress: string;
  chain: string;
  securityScore: number;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  findings: AuditFinding[];
  contractInfo: {
    name: string;
    compiler: string;
    verified: boolean;
  };
}

function AuditPageContent() {
  const [address, setAddress] = useState('');
  const [selectedChain, setSelectedChain] = useState<ChainId>('ethereum');
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!address.trim()) {
      setError('Please enter a contract address');
      return;
    }

    setLoading(true);
    setError('');
    setAuditResult(null);

    try {
      const response = await fetch(`/api/audit/analyze?address=${address}&chain=${selectedChain}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze contract');
      }

      setAuditResult(data);
    } catch (err: any) {
      setError(err.message || 'Failed to analyze contract');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Critical':
        return 'bg-red-500 text-white';
      case 'High':
        return 'bg-orange-500 text-white';
      case 'Medium':
        return 'bg-yellow-500 text-white';
      case 'Low':
        return 'bg-blue-500 text-white';
      case 'Info':
        return 'bg-gray-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getRiskLevelColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Low':
        return 'text-green-500';
      case 'Medium':
        return 'text-yellow-500';
      case 'High':
        return 'text-orange-500';
      case 'Critical':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  const getSeverityIcon = (detected: boolean, severity: string) => {
    if (!detected) {
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    }
    switch (severity) {
      case 'Critical':
      case 'High':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'Medium':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'Low':
      case 'Info':
        return <Info className="h-5 w-5 text-blue-500" />;
      default:
        return <Info className="h-5 w-5 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-terminal-black text-terminal-green pb-24">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 border-2 border-terminal-green-dark p-6 bg-black/50 shadow-terminal-glow-sm">
          <div className="flex items-center gap-3">
            <Shield className="h-6 w-6 text-terminal-green animate-pulse" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold font-mono tracking-wider break-words">{'>'} SECURITY AUDIT</h1>
              <p className="text-terminal-green-dark text-sm font-mono mt-1">
                Smart contract vulnerability scanner
              </p>
            </div>
          </div>
        </div>

        {/* Search Section */}
        <div className="mb-8">
          <Card 
            className="border-2 border-terminal-green bg-black/50 shadow-terminal-glow backdrop-blur-sm"
          >
            <CardHeader className="space-y-4 pb-6">
              <div className="space-y-3">
                <CardTitle className="text-2xl font-bold font-mono text-terminal-green">{'>'} CONTRACT ANALYSIS</CardTitle>
                <CardDescription className="text-base text-terminal-green-dark font-mono">
                  Execute security audit on verified contract
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pb-8">
              <div className="space-y-4">
                <div className="flex flex-col gap-4">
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
                  <Input
                    type="text"
                    placeholder="0x..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
                    className="h-14 text-base border-2 border-terminal-green bg-black text-terminal-green font-mono focus:shadow-terminal-glow-sm"
                  />
                  <Button 
                    onClick={handleAnalyze} 
                    disabled={loading}
                    size="lg"
                    className="h-14 text-base font-bold bg-terminal-green text-black hover:bg-terminal-green-light border-2 border-terminal-green shadow-terminal-glow-sm font-mono"
                  >
                    <Search className="h-5 w-5 mr-2" />
                    {loading ? 'SCANNING...' : 'EXECUTE AUDIT'}
                  </Button>
                </div>
                {error && (
                  <div className="p-4 bg-destructive/10 border-2 border-destructive/20 rounded-lg">
                    <p className="text-sm text-destructive font-medium">{error}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Audit Results */}
        {auditResult && (
          <>
            {/* Security Score Overview */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <Card>
                <CardHeader className="pb-3">
                  <CardDescription>Security Score</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-4xl font-bold">{auditResult.securityScore}/100</p>
                    <Progress value={auditResult.securityScore} className="h-2" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardDescription>Risk Level</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className={`text-3xl font-bold ${getRiskLevelColor(auditResult.riskLevel)}`}>
                    {auditResult.riskLevel}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardDescription>Contract Info</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    <p className="font-semibold">{auditResult.contractInfo.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {auditResult.contractInfo.compiler}
                    </p>
                    <Badge variant="default" className="mt-1">Verified</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Findings */}
            <Card className="mb-8">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Audit Findings</CardTitle>
                    <CardDescription>
                      Detected vulnerabilities and security concerns
                    </CardDescription>
                  </div>
                  <Button variant="outline" size="default" asChild>
                    <a
                      href={`${CHAIN_CONFIGS[selectedChain].explorerUrl}/address/${auditResult.contractAddress}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View on Explorer
                    </a>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {auditResult.findings.map((finding, index) => (
                    <div
                      key={index}
                      className={`border rounded-lg p-4 ${
                        finding.detected ? 'border-l-4' : ''
                      } ${
                        finding.detected && finding.severity === 'Critical'
                          ? 'border-l-red-500'
                          : finding.detected && finding.severity === 'High'
                          ? 'border-l-orange-500'
                          : finding.detected && finding.severity === 'Medium'
                          ? 'border-l-yellow-500'
                          : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {getSeverityIcon(finding.detected, finding.severity)}
                        <div className="flex-1 h-12 text-base border-2">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold">{finding.title}</h4>
                            <Badge className={getSeverityColor(finding.severity)}>
                              {finding.severity}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{finding.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Disclaimer */}
            <Card className="border-yellow-500/50 bg-yellow-500/5">
              <CardContent className="pt-6">
                <div className="flex gap-3">
                  <AlertTriangle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-semibold text-sm">Disclaimer</p>
                    <p className="text-sm text-muted-foreground">
                      This audit is automated and provides a preliminary security assessment. It should not
                      be considered a comprehensive security audit. Always conduct thorough due diligence
                      and consult with security professionals before interacting with smart contracts.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {/* Empty State */}
        {!auditResult && !loading && (
          <Card 
            className="bg-background/95 backdrop-blur-xl border-2 shadow-xl"
            style={{
              boxShadow: '0 4px 24px rgba(0, 0, 0, 0.08)'
            }}
          >
            <CardContent className="py-16">
              <div className="text-center">
                <div className="inline-flex p-6 bg-primary/10 rounded-full mb-6">
                  <Shield className="h-20 w-20 text-primary" />
                </div>
                <h3 className="text-2xl font-bold mb-3">No Audit Performed</h3>
                <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
                  Enter a verified contract address above to analyze its security
                </p>
                <div className="max-w-3xl mx-auto text-left bg-muted/30 rounded-2xl p-8">
                  <p className="text-base font-semibold mb-5">This audit will check for:</p>
                  <ul className="grid md:grid-cols-2 gap-4">
                    <li className="flex items-center gap-3 p-3 bg-background rounded-lg">
                      <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                      <span className="text-sm font-medium">Mint function detection</span>
                    </li>
                    <li className="flex items-center gap-3 p-3 bg-background rounded-lg">
                      <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                      <span className="text-sm font-medium">Blacklist mechanisms</span>
                    </li>
                    <li className="flex items-center gap-3 p-3 bg-background rounded-lg">
                      <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                      <span className="text-sm font-medium">Pause/freeze functionality</span>
                    </li>
                    <li className="flex items-center gap-3 p-3 bg-background rounded-lg">
                      <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                      <span className="text-sm font-medium">Ownership controls</span>
                    </li>
                    <li className="flex items-center gap-3 p-3 bg-background rounded-lg">
                      <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                      <span className="text-sm font-medium">Hidden fees detection</span>
                    </li>
                    <li className="flex items-center gap-3 p-3 bg-background rounded-lg">
                      <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                      <span className="text-sm font-medium">Self-destruct capability</span>
                    </li>
                    <li className="flex items-center gap-3 p-3 bg-background rounded-lg">
                      <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                      <span className="text-sm font-medium">Delegate calls</span>
                    </li>
                    <li className="flex items-center gap-3 p-3 bg-background rounded-lg">
                      <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                      <span className="text-sm font-medium">Reentrancy protection</span>
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}


export default function AuditPage() {
  return (
    <ProtectedRoute>
      <AuditPageContent />
    </ProtectedRoute>
  );
}
