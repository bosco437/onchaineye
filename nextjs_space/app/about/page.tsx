
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Eye, ArrowLeft, TrendingUp, Wallet, Shield, Calendar } from 'lucide-react'

export const metadata = {
  title: 'About | Onchaineye',
  description: 'Learn about Onchaineye blockchain analytics platform.',
}

export default function AboutPage() {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <div className="space-y-8">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="default" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
          </Button>
        </div>

        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <Eye className="h-16 w-16 text-primary" />
          </div>
          <h1 className="text-4xl font-bold">About Onchaineye</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Your comprehensive blockchain analytics platform for token analysis, wallet tracking, and smart contract audits.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="border-2 shadow-lg">
            <CardHeader>
              <CardTitle>Our Mission</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                To provide advanced blockchain analytics tools that empower users to make informed decisions 
                in the decentralized finance ecosystem. We believe in transparency, security, and accessibility 
                for all blockchain participants.
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 shadow-lg">
            <CardHeader>
              <CardTitle>What We Offer</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <TrendingUp className="h-5 w-5 text-blue-500" />
                  <span>Token Analysis & Risk Scoring</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Wallet className="h-5 w-5 text-purple-500" />
                  <span>Wallet Activity Tracking</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Shield className="h-5 w-5 text-green-500" />
                  <span>AI-Powered Contract Audits</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-orange-500" />
                  <span>Launch Calendar & Alerts</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Supported Chains</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="font-semibold">Ethereum</div>
                <div className="text-sm text-muted-foreground">ERC-20 Tokens</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="font-semibold">Base</div>
                <div className="text-sm text-muted-foreground">Layer 2 Solution</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="font-semibold">Arbitrum</div>
                <div className="text-sm text-muted-foreground">Optimistic Rollup</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="font-semibold">BSC</div>
                <div className="text-sm text-muted-foreground">Binance Smart Chain</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="font-semibold">Polygon</div>
                <div className="text-sm text-muted-foreground">PoS Sidechain</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="font-semibold">Optimism</div>
                <div className="text-sm text-muted-foreground">Optimistic Rollup</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="font-semibold">Solana</div>
                <div className="text-sm text-muted-foreground">SPL Tokens</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Button asChild size="lg">
            <Link href="/auth/register">
              Get Started Today
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
