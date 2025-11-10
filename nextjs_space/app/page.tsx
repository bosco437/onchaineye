
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  TrendingUp, 
  Wallet, 
  Shield, 
  Calendar,
  Eye,
  BarChart3,
  ChevronRight,
  CheckCircle2,
  Zap,
  Globe,
  Lock
} from 'lucide-react'
import { prisma } from '@/lib/db'

async function getStats() {
  try {
    const stats = await prisma.platformStats.findUnique({
      where: { id: 'main-stats' }
    })
    return stats || {
      totalUsers: 0,
      totalTokensAnalyzed: 0,
      totalAudits: 0,
      totalLaunches: 0
    }
  } catch (error) {
    return {
      totalUsers: 0,
      totalTokensAnalyzed: 0,
      totalAudits: 0,
      totalLaunches: 0
    }
  }
}

const features = [
  {
    icon: TrendingUp,
    title: 'Token Analyzer',
    description: 'Comprehensive token analysis with risk scoring, holder distribution, and contract verification.',
    href: '/analyzer',
    color: 'text-blue-600 dark:text-blue-400'
  },
  {
    icon: Wallet,
    title: 'Wallet Tracker',
    description: 'Real-time wallet monitoring with transaction history and portfolio tracking across chains.',
    href: '/wallet',
    color: 'text-purple-600 dark:text-purple-400'
  },
  {
    icon: Shield,
    title: 'Smart Contract Audit',
    description: 'AI-powered security analysis to detect vulnerabilities and malicious code patterns.',
    href: '/audit',
    color: 'text-emerald-600 dark:text-emerald-400'
  },
  {
    icon: Calendar,
    title: 'Launch Calendar',
    description: 'Track upcoming token launches and get early access to new projects across all chains.',
    href: '/calendar',
    color: 'text-orange-600 dark:text-orange-400'
  }
]

export default async function HomePage() {
  const stats = await getStats()

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50/50 via-white to-white dark:from-blue-950/20 dark:via-background dark:to-background"></div>
        
        <div className="container relative mx-auto max-w-7xl px-4">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <Badge variant="secondary" className="px-4 py-2 text-sm font-medium">
              <Zap className="h-3.5 w-3.5 mr-2" />
              Advanced Blockchain Intelligence Platform
            </Badge>
            
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight">
              <span className="block text-foreground">
                Onchaineye
              </span>
              <span className="block mt-2 text-3xl md:text-4xl lg:text-5xl font-normal text-muted-foreground">
                Smart trading starts here
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Comprehensive blockchain analytics for token analysis, wallet tracking, and smart contract audits. Make informed decisions with real-time data.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button size="lg" asChild className="h-12 px-8 text-base font-semibold">
                <Link href="/analyzer">
                  Get Started
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="h-12 px-8 text-base font-semibold">
                <Link href="/auth/register">
                  Create Account
                </Link>
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-12 max-w-4xl mx-auto">
              {[
                { label: 'Active Users', value: stats.totalUsers, icon: Eye },
                { label: 'Tokens Analyzed', value: stats.totalTokensAnalyzed, icon: BarChart3 },
                { label: 'Audits Performed', value: stats.totalAudits, icon: Shield },
                { label: 'Launches Tracked', value: stats.totalLaunches, icon: Calendar }
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-3xl lg:text-4xl font-bold text-foreground mb-1">
                    {stat.value.toLocaleString()}+
                  </div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold">
              Everything you need to trade smarter
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Professional-grade tools for token analysis, wallet tracking, and security audits
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <Link href={feature.href} key={index}>
                <div className="group p-8 rounded-2xl border bg-card hover:shadow-lg transition-all duration-300 h-full">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-xl bg-muted ${feature.color}`}>
                      <feature.icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1 space-y-2">
                      <h3 className="text-xl font-semibold group-hover:text-primary transition-colors">
                        {feature.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {feature.description}
                      </p>
                      <div className="flex items-center text-sm font-medium text-primary pt-2">
                        <span>Learn more</span>
                        <ChevronRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-6">
              <Badge variant="secondary" className="px-3 py-1">
                Why Choose Onchaineye
              </Badge>
              <h2 className="text-3xl lg:text-4xl font-bold">
                Built for serious traders
              </h2>
              <p className="text-lg text-muted-foreground">
                Get access to institutional-grade blockchain analytics and security tools designed for professional traders.
              </p>

              <div className="space-y-4 pt-4">
                {[
                  { icon: Globe, text: 'Multi-chain support: Ethereum, Base, Arbitrum, BSC & Solana' },
                  { icon: Zap, text: 'Real-time data updates with sub-second latency' },
                  { icon: Shield, text: 'AI-powered security and risk assessment' },
                  { icon: Lock, text: 'Enterprise-grade security and data protection' }
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="p-1.5 rounded-lg bg-primary/10 mt-0.5">
                      <item.icon className="h-4 w-4 text-primary" />
                    </div>
                    <span className="text-base text-foreground">{item.text}</span>
                  </div>
                ))}
              </div>

              <Button asChild size="lg" className="h-12 px-8 mt-6">
                <Link href="/auth/register">
                  Get Started Free
                  <ChevronRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
            
            {/* Right Side */}
            <div className="grid grid-cols-2 gap-6">
              {[
                { icon: Globe, title: 'Multi-Chain', desc: 'Cross-chain analytics' },
                { icon: Zap, title: 'Real-Time', desc: 'Instant updates' },
                { icon: Shield, title: 'Secure', desc: 'Protected data' },
                { icon: BarChart3, title: 'Analytics', desc: 'Deep insights' }
              ].map((item, i) => (
                <div key={i} className="p-6 rounded-xl border bg-card text-center">
                  <div className="inline-flex p-3 rounded-lg bg-primary/10 mb-3">
                    <item.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="text-lg font-semibold mb-1">{item.title}</div>
                  <div className="text-sm text-muted-foreground">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto max-w-7xl px-4 text-center">
          <div className="space-y-6 max-w-3xl mx-auto">
            <h2 className="text-3xl lg:text-4xl font-bold">
              Ready to make smarter trades?
            </h2>
            <p className="text-lg text-primary-foreground/90">
              Join thousands of traders using Onchaineye to analyze tokens, track wallets, and avoid scams
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button size="lg" variant="secondary" asChild className="h-12 px-8">
                <Link href="/analyzer">
                  <TrendingUp className="mr-2 h-5 w-5" />
                  Start Analyzing
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="h-12 px-8 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10">
                <Link href="/calendar">
                  View Launch Calendar
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
