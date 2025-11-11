
'use client';

import Link from 'next/link';
import { Search, Shield, Activity, Calendar, Eye, ArrowRight, Terminal as TerminalIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useEffect, useState } from 'react';

export default function HomePage() {
  const [typedText, setTypedText] = useState('');
  const [currentLine, setCurrentLine] = useState(0);
  const fullText = 'ONCHAINEYE // BLOCKCHAIN INTELLIGENCE TERMINAL';
  
  useEffect(() => {
    if (typedText.length < fullText.length) {
      const timeout = setTimeout(() => {
        setTypedText(fullText.slice(0, typedText.length + 1));
      }, 50);
      return () => clearTimeout(timeout);
    }
  }, [typedText]);

  const bootSequence = [
    'SYSTEM BOOT SEQUENCE INITIATED...',
    'LOADING BLOCKCHAIN MODULES...',
    'CONNECTING TO ETHEREUM MAINNET... [OK]',
    'CONNECTING TO BNB CHAIN... [OK]',
    'CONNECTING TO SOLANA... [OK]',
    'CONNECTING TO BASE... [OK]',
    'CONNECTING TO POLYGON... [OK]',
    'INITIALIZING SECURITY PROTOCOLS... [OK]',
    'SYSTEM READY'
  ];

  useEffect(() => {
    if (currentLine < bootSequence.length) {
      const timeout = setTimeout(() => {
        setCurrentLine(currentLine + 1);
      }, 300);
      return () => clearTimeout(timeout);
    }
  }, [currentLine]);

  const features = [
    {
      icon: Eye,
      title: 'WALLET TRACKER',
      description: 'Monitor wallet activity across multiple chains with real-time balance tracking',
      command: '> tracker.init()',
    },
    {
      icon: Search,
      title: 'TOKEN ANALYZER',
      description: 'Deep analysis of token metrics, liquidity, and holder distribution',
      command: '> analyze.token()',
    },
    {
      icon: Shield,
      title: 'SMART CONTRACT AUDIT',
      description: 'Automated vulnerability detection and security assessment',
      command: '> audit.scan()',
    },
    {
      icon: Calendar,
      title: 'LAUNCH CALENDAR',
      description: 'Track upcoming token launches and project deployments',
      command: '> calendar.view()',
    },
    {
      icon: Activity,
      title: 'WATCHLIST ALERTS',
      description: 'Real-time transaction notifications for tracked wallets',
      command: '> alerts.enable()',
    },
    {
      icon: TerminalIcon,
      title: 'MULTI-CHAIN SUPPORT',
      description: 'Unified interface for Ethereum, Solana, BNB, Base, Polygon, Arbitrum, Optimism',
      command: '> chains.connect()',
    },
  ];

  return (
    <div className="min-h-screen bg-terminal-black text-terminal-green overflow-hidden">
      {/* Header Terminal Section */}
      <div className="container mx-auto px-4 py-8 md:py-16">
        <div className="border-2 border-terminal-green shadow-terminal-glow p-6 md:p-8 bg-black/50 backdrop-blur-sm">
          <div className="mb-6">
            <div className="text-sm md:text-base mb-2 opacity-70">
              SYSTEM: BLOCKCHAIN-INTELLIGENCE-V1.0
            </div>
            <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold tracking-wider mb-4">
              {typedText}
              <span className="animate-terminal-blink">_</span>
            </h1>
            <div className="h-32 overflow-hidden text-xs md:text-sm space-y-1 font-mono">
              {bootSequence.slice(0, currentLine).map((line, i) => (
                <div key={i} className="opacity-80">
                  {line}
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-terminal-green-dark pt-6 mt-6">
            <p className="text-base md:text-lg mb-6 opacity-90">
              {'>'} Advanced blockchain intelligence platform for on-chain analysis and monitoring
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/auth/register">
                <Button 
                  size="lg" 
                  className="w-full sm:w-auto bg-terminal-green text-black hover:bg-terminal-green-light font-bold border-2 border-terminal-green shadow-terminal-glow-sm"
                >
                  INITIALIZE SYSTEM
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/auth/login">
                <Button 
                  size="lg" 
                  variant="outline"
                  className="w-full sm:w-auto border-2 border-terminal-green text-terminal-green hover:bg-terminal-green hover:text-black font-bold"
                >
                  ACCESS TERMINAL
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'CHAINS SUPPORTED', value: '7+' },
            { label: 'TOKENS ANALYZED', value: '10K+' },
            { label: 'AUDITS COMPLETED', value: '5K+' },
            { label: 'WALLETS TRACKED', value: '50K+' },
          ].map((stat, i) => (
            <Card key={i} className="border-2 border-terminal-green-dark bg-black/50 backdrop-blur-sm">
              <CardContent className="p-4 text-center">
                <div className="text-2xl md:text-3xl font-bold text-terminal-green mb-1">
                  {stat.value}
                </div>
                <div className="text-xs md:text-sm text-terminal-green-dark">
                  {stat.label}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Features Grid */}
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold mb-2">
            {'>'} SYSTEM MODULES
          </h2>
          <p className="text-terminal-green-dark">
            Available tools and capabilities
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <Card 
              key={i} 
              className="border-2 border-terminal-green-dark bg-black/50 backdrop-blur-sm hover:border-terminal-green hover:shadow-terminal-glow-sm transition-all duration-300 group"
            >
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <feature.icon className="h-6 w-6 text-terminal-green" />
                  <h3 className="text-lg font-bold">
                    {feature.title}
                  </h3>
                </div>
                <p className="text-sm text-terminal-green-dark mb-4">
                  {feature.description}
                </p>
                <div className="text-xs font-mono opacity-60 group-hover:opacity-100 transition-opacity">
                  {feature.command}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Supported Chains */}
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="border-2 border-terminal-green-dark bg-black/50 backdrop-blur-sm p-6 md:p-8">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">
            {'>'} NETWORK STATUS
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {['ETHEREUM', 'BNB', 'SOLANA', 'BASE', 'POLYGON', 'ARBITRUM', 'OPTIMISM'].map((chain) => (
              <div key={chain} className="text-center p-3 border border-terminal-green-darker">
                <div className="text-xs mb-2 text-terminal-green-dark">CHAIN</div>
                <div className="text-sm font-bold">{chain}</div>
                <div className="text-xs text-terminal-green mt-2">
                  {'>'} ONLINE
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 py-8 md:py-16">
        <div className="border-4 border-terminal-green shadow-terminal-glow-lg bg-black/70 backdrop-blur-sm p-8 md:p-12 text-center">
          <h2 className="text-2xl md:text-4xl font-bold mb-4">
            READY TO DEPLOY?
          </h2>
          <p className="text-lg md:text-xl text-terminal-green-dark mb-8">
            Access advanced blockchain intelligence tools
          </p>
          <Link href="/auth/register">
            <Button 
              size="lg"
              className="bg-terminal-green text-black hover:bg-terminal-green-light font-bold text-lg px-8 py-6 border-2 border-terminal-green shadow-terminal-glow"
            >
              DEPLOY SYSTEM NOW
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
