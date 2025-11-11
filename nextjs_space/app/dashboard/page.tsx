
'use client';

import { ProtectedRoute } from '@/components/protected-route';
import { useSession } from 'next-auth/react';
import { 
  Wallet, 
  TrendingUp, 
  Shield, 
  Map, 
  Calendar, 
  Activity,
  ArrowRight 
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const features = [
  {
    title: 'Wallet Tracker',
    description: 'Track wallet balances, tokens, and transaction history across multiple chains',
    icon: Wallet,
    href: '/wallet',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
  },
  {
    title: 'Token Analyzer',
    description: 'Analyze token metrics, holder distribution, and risk factors',
    icon: TrendingUp,
    href: '/analyzer',
    color: 'text-green-500',
    bgColor: 'bg-green-500/10',
  },
  {
    title: 'Smart Contract Audit',
    description: 'Verify and audit smart contracts for security vulnerabilities',
    icon: Shield,
    href: '/audit',
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
  },
  {
    title: 'Bubble Maps',
    description: 'Visualize token holder distribution with interactive bubble charts',
    icon: Map,
    href: '/bubble-maps',
    color: 'text-pink-500',
    bgColor: 'bg-pink-500/10',
  },
  {
    title: 'Launch Calendar',
    description: 'Stay updated with upcoming token launches and events',
    icon: Calendar,
    href: '/calendar',
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/10',
  },
];

function DashboardContent() {
  const { data: session } = useSession() || {};

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">
            Welcome back, {session?.user?.name || session?.user?.email}!
          </h1>
          <p className="text-muted-foreground text-lg">
            Choose a feature to get started with blockchain analytics
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Link key={feature.href} href={feature.href}>
                <Card className="h-full hover:shadow-lg transition-all duration-300 hover:border-primary/50 cursor-pointer group">
                  <CardHeader>
                    <div className={`w-12 h-12 rounded-lg ${feature.bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <Icon className={`h-6 w-6 ${feature.color}`} />
                    </div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                    <CardDescription className="text-sm">
                      {feature.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="ghost" className="w-full group-hover:bg-primary/10">
                      Get Started
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Quick Stats */}
        <Card className="border-2 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Supported Chains
            </CardTitle>
            <CardDescription>
              Onchaineye supports multiple EVM-compatible blockchains and Solana
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {['Ethereum', 'BNB Chain', 'Base', 'Polygon', 'Optimism', 'Arbitrum', 'Solana'].map((chain) => (
                <div
                  key={chain}
                  className="px-4 py-2 rounded-full bg-primary/10 text-primary font-medium text-sm"
                >
                  {chain}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
