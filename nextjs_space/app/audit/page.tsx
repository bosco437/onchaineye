
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Shield, ArrowLeft } from 'lucide-react'

export const metadata = {
  title: 'Smart Contract Audit | Onchaineye',
  description: 'AI-powered smart contract audits detecting vulnerabilities and suspicious patterns.',
}

export default function AuditPage() {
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
            <div className="p-4 rounded-full bg-gradient-to-r from-green-500 to-emerald-500">
              <Shield className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold">Smart Contract Audit</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            AI-powered smart contract audits detecting vulnerabilities and suspicious patterns.
          </p>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Coming Soon</CardTitle>
            <CardDescription>
              The Smart Contract Audit feature is currently under development.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-muted-foreground">
                This feature will provide:
              </p>
              <ul className="list-disc list-inside space-y-2 text-sm">
                <li>AI-powered vulnerability detection</li>
                <li>Mint function analysis</li>
                <li>Blacklist mechanism detection</li>
                <li>Pause/freeze function analysis</li>
                <li>Ownership control assessment</li>
                <li>Honeypot risk evaluation</li>
                <li>Hidden fees detection</li>
                <li>Comprehensive audit reports</li>
                <li>Security score calculation</li>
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
