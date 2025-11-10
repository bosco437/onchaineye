import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  TrendingUp, 
  Wallet, 
  Shield, 
  Calendar,
  Eye,
  Users,
  FileSearch,
  Rocket,
  ArrowRight,
  CheckCircle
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
    description: 'Comprehensive token analysis with risk scoring, contract verification, and health metrics.',
    href: '/analyzer',
    gradient: 'from-blue-500 to-cyan-500'
  },
  {
    icon: Wallet,
    title: 'Wallet Tracker',
    description: 'Track wallet activities, transaction history, and connected wallets across multiple chains.',
    href: '/wallet',
    gradient: 'from-purple-500 to-pink-500'
  },
  {
    icon: Shield,
    title: 'Smart Contract Audit',
    description: 'AI-powered smart contract audits detecting vulnerabilities and suspicious patterns.',
    href: '/audit',
    gradient: 'from-green-500 to-emerald-500'
  },
  {
    icon: Calendar,
    title: 'Launch Calendar',
    description: 'Stay updated with upcoming token launches, ICOs, and project milestones.',
    href: '/calendar',
    gradient: 'from-orange-500 to-red-500'
  }
]

const benefits = [
  'Multi-chain support (Ethereum, Base, Arbitrum, BSC)',
  'Real-time blockchain data analysis',
  'AI-powered risk assessment',
  'Comprehensive audit reports',
  'User-friendly dashboard',
  'Secure data storage'
]

export default async function HomePage() {
  const stats = await getStats()

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-muted/20 py-20 lg:py-32">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center space-y-8">
            <div className="space-y-4">
              <Badge variant="secondary" className="mb-4">
                <Eye className="mr-2 h-4 w-4" />
                Advanced Blockchain Analytics
              </Badge>
              <h1 className="text-4xl lg:text-6xl font-bold tracking-tight">
                <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Onchaineye
                </span>
              </h1>
              <p className="text-xl lg:text-2xl text-muted-foreground max-w-3xl mx-auto">
                Your comprehensive blockchain analytics platform for token analysis, wallet tracking, and smart contract audits
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" asChild className="h-12 px-8">
                <Link href="/analyzer">
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="h-12 px-8">
                <Link href="/auth/register">
                  Create Account
                </Link>
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mt-16 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="text-3xl lg:text-4xl font-bold text-primary">
                  {stats.totalUsers.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Active Users</div>
              </div>
              <div className="text-center">
                <div className="text-3xl lg:text-4xl font-bold text-primary">
                  {stats.totalTokensAnalyzed.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Tokens Analyzed</div>
              </div>
              <div className="text-center">
                <div className="text-3xl lg:text-4xl font-bold text-primary">
                  {stats.totalAudits.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Audits Performed</div>
              </div>
              <div className="text-center">
                <div className="text-3xl lg:text-4xl font-bold text-primary">
                  {stats.totalLaunches.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Launches Tracked</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold">
              Powerful Analytics Tools
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to analyze, track, and audit blockchain projects with confidence
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="group hover:shadow-lg transition-all duration-300 border-2 hover:border-primary/20">
                <CardHeader>
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-xl bg-gradient-to-r ${feature.gradient}`}>
                      <feature.icon className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{feature.title}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base mb-4">
                    {feature.description}
                  </CardDescription>
                  <Button asChild variant="outline" className="group-hover:bg-primary group-hover:text-primary-foreground">
                    <Link href={feature.href}>
                      Explore
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20">
        <div className="container mx-auto max-w-7xl px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl lg:text-4xl font-bold">
                Why Choose Onchaineye?
              </h2>
              <p className="text-lg text-muted-foreground">
                Get comprehensive insights into blockchain projects with our advanced analytics platform
              </p>
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-muted-foreground">{benefit}</span>
                  </div>
                ))}
              </div>
              <Button asChild size="lg" className="mt-8">
                <Link href="/auth/register">
                  Start Free Today
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <Card className="p-6 text-center">
                <Users className="h-8 w-8 text-primary mx-auto mb-3" />
                <div className="text-2xl font-bold">Multi-Chain</div>
                <div className="text-sm text-muted-foreground">Support</div>
              </Card>
              <Card className="p-6 text-center">
                <FileSearch className="h-8 w-8 text-primary mx-auto mb-3" />
                <div className="text-2xl font-bold">Real-Time</div>
                <div className="text-sm text-muted-foreground">Analysis</div>
              </Card>
              <Card className="p-6 text-center">
                <Shield className="h-8 w-8 text-primary mx-auto mb-3" />
                <div className="text-2xl font-bold">Secure</div>
                <div className="text-sm text-muted-foreground">Platform</div>
              </Card>
              <Card className="p-6 text-center">
                <Rocket className="h-8 w-8 text-primary mx-auto mb-3" />
                <div className="text-2xl font-bold">Fast</div>
                <div className="text-sm text-muted-foreground">Results</div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="container mx-auto max-w-7xl px-4 text-center">
          <div className="space-y-6">
            <h2 className="text-3xl lg:text-4xl font-bold text-white">
              Ready to Start Analyzing?
            </h2>
            <p className="text-xl text-blue-100 max-w-2xl mx-auto">
              Join thousands of users who trust Onchaineye for their blockchain analytics needs
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" variant="secondary" asChild className="h-12 px-8">
                <Link href="/analyzer">
                  Start Analysis
                  <TrendingUp className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="h-12 px-8 text-white border-white hover:bg-white hover:text-primary">
                <Link href="/auth/register">
                  Create Free Account
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}