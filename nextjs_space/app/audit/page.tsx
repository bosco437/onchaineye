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
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-lg">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Smart Contract Audit</h1>
              <p className="text-muted-foreground">
                Analyze smart contracts for vulnerabilities and security risks
              </p>
            </div>
          </div>
        </div>

        {/* Search Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Analyze Contract</CardTitle>
            <CardDescription>
              Enter a verified contract address to perform a security audit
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
                  placeholder="0x... (Contract address)"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
                  className="flex-1"
                />
                <Button onClick={handleAnalyze} disabled={loading}>
                  <Search className="h-4 w-4 mr-2" />
                  {loading ? 'Analyzing...' : 'Analyze'}
                </Button>
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>
          </CardContent>
        </Card>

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
                  <Button variant="outline" size="sm" asChild>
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
                        <div className="flex-1">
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
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <Shield className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Audit Performed</h3>
                <p className="text-muted-foreground mb-6">
                  Enter a verified contract address above to analyze its security
                </p>
                <div className="max-w-2xl mx-auto text-left">
                  <p className="text-sm text-muted-foreground mb-3">This audit will check for:</p>
                  <ul className="grid md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Mint function detection
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Blacklist mechanisms
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Pause/freeze functionality
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Ownership controls
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Hidden fees detection
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Self-destruct capability
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Delegate calls
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Reentrancy protection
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
