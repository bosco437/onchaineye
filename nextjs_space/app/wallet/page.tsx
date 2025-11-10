
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Wallet, ArrowLeft } from 'lucide-react'

export const metadata = {
  title: 'Wallet Tracker | Onchaineye',
  description: 'Track wallet activities, transaction history, and connected wallets.',
}

export default function WalletPage() {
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
            <div className="p-4 rounded-full bg-gradient-to-r from-purple-500 to-pink-500">
              <Wallet className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold">Wallet Tracker</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Track wallet activities, transaction history, and connected wallets across multiple chains.
          </p>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Coming Soon</CardTitle>
            <CardDescription>
              The Wallet Tracker feature is currently under development.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-muted-foreground">
                This feature will provide:
              </p>
              <ul className="list-disc list-inside space-y-2 text-sm">
                <li>Real-time wallet balance tracking</li>
                <li>Complete transaction history</li>
                <li>Connected wallets analysis</li>
                <li>Transaction filtering and search</li>
                <li>Multi-chain support</li>
                <li>Portfolio tracking</li>
                <li>Watchlist integration</li>
                <li>Export functionality</li>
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
