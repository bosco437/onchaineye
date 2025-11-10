import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  TrendingUp, 
  Wallet, 
  Shield, 
  Calendar,
  Eye,
  Zap,
  Lock,
  Activity,
  ArrowRight,
  Sparkles,
  BarChart3,
  Network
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
    description: 'Deep dive into any token with comprehensive risk scoring, holder analysis, and contract verification in seconds.',
    href: '/analyzer',
    gradient: 'from-blue-500 via-blue-600 to-cyan-500'
  },
  {
    icon: Wallet,
    title: 'Wallet Tracker',
    description: 'Track any wallet in real-time. Monitor transactions, connected addresses, and portfolio movements instantly.',
    href: '/wallet',
    gradient: 'from-purple-500 via-purple-600 to-pink-500'
  },
  {
    icon: Shield,
    title: 'Smart Contract Audit',
    description: 'AI-powered security analysis. Detect vulnerabilities, rug pulls, and malicious code before you invest.',
    href: '/audit',
    gradient: 'from-emerald-500 via-green-600 to-teal-500'
  },
  {
    icon: Calendar,
    title: 'Launch Calendar',
    description: 'Never miss the next gem. Get early access to vetted token launches and upcoming projects.',
    href: '/calendar',
    gradient: 'from-orange-500 via-red-500 to-pink-500'
  }
]

export default async function HomePage() {
  const stats = await getStats()

  return (
    <div className="min-h-screen">
      {/* Hero Section with Animated Background */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        {/* Animated Grid Background */}
        <div className="absolute inset-0 grid-bg opacity-20"></div>
        
        {/* Gradient Orbs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        
        <div className="container relative mx-auto max-w-7xl px-4">
          <div className="text-center space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-sm">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Advanced Blockchain Intelligence</span>
            </div>
            
            {/* Main Heading */}
            <div className="space-y-6">
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight">
                <span className="block text-gradient animate-gradient">
                  Onchaineye
                </span>
              </h1>
              <p className="text-xl md:text-2xl lg:text-3xl text-muted-foreground max-w-4xl mx-auto font-light">
                The ultimate platform for <span className="text-gradient-blue font-semibold">token analysis</span>, 
                <span className="text-gradient-purple font-semibold"> wallet tracking</span>, and 
                <span className="text-gradient-green font-semibold"> smart contract audits</span>
              </p>
            </div>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button size="lg" asChild className="h-14 px-10 text-lg rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-lg shadow-blue-500/50">
                <Link href="/analyzer">
                  <Eye className="mr-2 h-5 w-5" />
                  Start Analyzing
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="h-14 px-10 text-lg rounded-full border-2 hover:bg-accent">
                <Link href="/auth/register">
                  Create Free Account
                </Link>
              </Button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-20 max-w-5xl mx-auto">
              {[
                { label: 'Active Users', value: stats.totalUsers, icon: Eye },
                { label: 'Tokens Analyzed', value: stats.totalTokensAnalyzed, icon: BarChart3 },
                { label: 'Audits Performed', value: stats.totalAudits, icon: Shield },
                { label: 'Launches Tracked', value: stats.totalLaunches, icon: Zap }
              ].map((stat, i) => (
                <div key={i} className="glow-card p-6 text-center group hover:scale-105 transition-transform duration-300">
                  <stat.icon className="h-8 w-8 text-primary mx-auto mb-3 opacity-60" />
                  <div className="text-4xl font-bold text-gradient mb-2">
                    {stat.value.toLocaleString()}+
                  </div>
                  <div className="text-sm text-muted-foreground font-medium">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section with 3D Cards */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent"></div>
        
        <div className="container relative mx-auto max-w-7xl px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold">
              <span className="text-gradient">Powerful Tools</span> for Every Trader
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Professional-grade blockchain analytics that give you the edge you need
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <Link href={feature.href} key={index}>
                <div className="glow-card p-8 group cursor-pointer hover:scale-[1.02] transition-all duration-500">
                  <div className="flex items-start gap-6">
                    <div className={`p-4 rounded-2xl bg-gradient-to-br ${feature.gradient} shadow-2xl group-hover:scale-110 transition-transform duration-500`}>
                      <feature.icon className="h-8 w-8 text-white" />
                    </div>
                    <div className="flex-1 space-y-3">
                      <h3 className="text-2xl font-bold group-hover:text-primary transition-colors">
                        {feature.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {feature.description}
                      </p>
                      <div className="flex items-center text-primary font-medium pt-2 group-hover:gap-3 gap-2 transition-all">
                        <span>Explore</span>
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Section */}
      <section className="py-20 bg-gradient-to-br from-background via-primary/5 to-background">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge className="bg-primary/10 text-primary border-primary/20">
                  <Sparkles className="mr-2 h-4 w-4" />
                  Why Onchaineye
                </Badge>
                <h2 className="text-4xl lg:text-5xl font-bold">
                  Your Edge in <span className="text-gradient">Crypto Intelligence</span>
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Access institutional-grade blockchain analytics that were previously available only to hedge funds and whales.
                </p>
              </div>

              <div className="space-y-4">
                {[
                  { icon: Network, text: 'Multi-chain support across Ethereum, Base, Arbitrum & BSC' },
                  { icon: Activity, text: 'Real-time blockchain data with millisecond latency' },
                  { icon: Shield, text: 'AI-powered risk assessment and security analysis' },
                  { icon: Lock, text: 'Bank-grade encryption and secure data storage' },
                  { icon: Zap, text: 'Lightning-fast analysis in under 3 seconds' },
                  { icon: Sparkles, text: 'Comprehensive audit reports with actionable insights' }
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-xl hover:bg-primary/5 transition-colors">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <item.icon className="h-5 w-5 text-primary" />
                    </div>
                    <span className="text-base">{item.text}</span>
                  </div>
                ))}
              </div>

              <Button asChild size="lg" className="h-12 px-8 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500">
                <Link href="/auth/register">
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
            
            {/* Right Side Visual */}
            <div className="grid grid-cols-2 gap-6">
              {[
                { icon: Network, title: 'Multi-Chain', desc: 'Cross-chain analytics', color: 'from-blue-500 to-cyan-500' },
                { icon: Zap, title: 'Real-Time', desc: 'Instant updates', color: 'from-yellow-500 to-orange-500' },
                { icon: Shield, title: 'Secure', desc: 'Encrypted data', color: 'from-green-500 to-emerald-500' },
                { icon: Activity, title: 'Fast', desc: 'Sub-second results', color: 'from-purple-500 to-pink-500' }
              ].map((item, i) => (
                <div key={i} className="glow-card p-8 text-center group hover:scale-105 transition-all duration-300">
                  <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${item.color} mb-4 shadow-lg`}>
                    <item.icon className="h-8 w-8 text-white" />
                  </div>
                  <div className="text-2xl font-bold mb-2">{item.title}</div>
                  <div className="text-sm text-muted-foreground">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 animate-gradient"></div>
        <div className="absolute inset-0 grid-bg opacity-10"></div>
        
        <div className="container relative mx-auto max-w-7xl px-4 text-center">
          <div className="space-y-8 max-w-3xl mx-auto">
            <h2 className="text-4xl lg:text-5xl font-bold text-white">
              Ready to Make Smarter Trades?
            </h2>
            <p className="text-xl text-blue-100">
              Join thousands of traders using Onchaineye to find gems, avoid rugs, and maximize profits
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6">
              <Button size="lg" variant="secondary" asChild className="h-14 px-10 text-lg rounded-full shadow-2xl">
                <Link href="/analyzer">
                  <TrendingUp className="mr-2 h-5 w-5" />
                  Start Analyzing Now
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="h-14 px-10 text-lg rounded-full border-2 border-white text-white hover:bg-white hover:text-purple-600">
                <Link href="/calendar">
                  <Calendar className="mr-2 h-5 w-5" />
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