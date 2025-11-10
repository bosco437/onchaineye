
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, ArrowLeft } from 'lucide-react'

export const metadata = {
  title: 'Token Analyzer | Onchaineye',
  description: 'Analyze tokens with comprehensive risk scoring and contract verification.',
}

export default function AnalyzerPage() {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <div className="space-y-8">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
          </Button>
        </div>

        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="p-4 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500">
              <TrendingUp className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold">Token Analyzer</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Comprehensive token analysis with risk scoring, contract verification, and health metrics.
          </p>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Coming Soon</CardTitle>
            <CardDescription>
              The Token Analyzer feature is currently under development.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-muted-foreground">
                This feature will provide:
              </p>
              <ul className="list-disc list-inside space-y-2 text-sm">
                <li>Token name, symbol, and total supply analysis</li>
                <li>Number of holders tracking</li>
                <li>Contract age and verification status</li>
                <li>Current price data (if available)</li>
                <li>Ownership status detection</li>
                <li>Risk function analysis (mint, pause, blacklist)</li>
                <li>Token Health Score (0-100)</li>
                <li>Watchlist integration</li>
              </ul>
              <div className="pt-4">
                <Button asChild>
                  <Link href="/auth/register">
                    Get Notified When Available
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
