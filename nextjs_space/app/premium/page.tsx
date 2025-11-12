
'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { CheckCircle2, Clock, Copy, Loader2, AlertTriangle, Crown, Zap } from 'lucide-react'
import { toast } from 'sonner'

export default function PremiumPage() {
  const { data: session, status } = useSession() || {}
  const router = useRouter()
  const [paymentHash, setPaymentHash] = useState('')
  const [loading, setLoading] = useState(false)
  const [userStatus, setUserStatus] = useState<any>(null)
  const [statusLoading, setStatusLoading] = useState(true)

  const WALLET_ADDRESS = '0xeACb3D7b1782E6eBc25E048C6BAFbbDEf4972955'
  const PAYMENT_AMOUNT = '0.02 BNB'

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login')
    } else if (status === 'authenticated') {
      fetchUserStatus()
    }
  }, [status, router])

  const fetchUserStatus = async () => {
    try {
      const res = await fetch('/api/profile')
      if (res.ok) {
        const data = await res.json()
        setUserStatus(data)
      }
    } catch (error) {
      console.error('Error fetching user status:', error)
    } finally {
      setStatusLoading(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard!')
  }

  const handleSubmitPayment = async () => {
    if (!paymentHash.trim()) {
      toast.error('Please enter a transaction hash')
      return
    }

    if (!paymentHash.startsWith('0x') || paymentHash.length !== 66) {
      toast.error('Invalid BNB transaction hash format')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/premium/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentHash })
      })

      const data = await res.json()

      if (res.ok) {
        toast.success('Payment submitted! Awaiting admin approval.')
        setPaymentHash('')
        fetchUserStatus()
      } else {
        toast.error(data.error || 'Failed to submit payment')
      }
    } catch (error) {
      console.error('Error submitting payment:', error)
      toast.error('Failed to submit payment')
    } finally {
      setLoading(false)
    }
  }

  if (status === 'loading' || statusLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  const now = new Date()
  const trialEndsAt = userStatus?.trialEndsAt ? new Date(userStatus.trialEndsAt) : null
  const isTrialActive = trialEndsAt && now < trialEndsAt
  const trialTimeLeft = trialEndsAt ? Math.max(0, Math.floor((trialEndsAt.getTime() - now.getTime()) / (1000 * 60))) : 0

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Crown className="h-10 w-10 text-yellow-500" />
          <h1 className="text-4xl font-bold">Premium Subscription</h1>
        </div>
        <p className="text-muted-foreground text-lg">
          Unlock full access to Wallet Tracker, Calendar, and Watchlist features
        </p>
      </div>

      {/* User Status */}
      {userStatus && (
        <Card className="mb-6 p-6 border-2">
          <h2 className="text-xl font-bold mb-4">Account Status</h2>
          
          {userStatus.isPremium ? (
            <Alert className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <AlertDescription className="text-green-900 dark:text-green-100">
                <strong>Premium Active</strong> - You have full access to all features!
                {userStatus.premiumExpiresAt && (
                  <p className="text-sm mt-1">
                    Expires: {new Date(userStatus.premiumExpiresAt).toLocaleDateString()}
                  </p>
                )}
              </AlertDescription>
            </Alert>
          ) : userStatus.pendingPaymentHash ? (
            <Alert className="bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800">
              <Clock className="h-5 w-5 text-yellow-600" />
              <AlertDescription className="text-yellow-900 dark:text-yellow-100">
                <strong>Payment Pending</strong> - Your payment is awaiting admin approval.
                <p className="text-sm mt-1">Transaction Hash: {userStatus.pendingPaymentHash.substring(0, 20)}...</p>
              </AlertDescription>
            </Alert>
          ) : isTrialActive ? (
            <Alert className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
              <Zap className="h-5 w-5 text-blue-600" />
              <AlertDescription className="text-blue-900 dark:text-blue-100">
                <strong>Free Trial Active</strong> - {trialTimeLeft} minutes remaining
                <p className="text-sm mt-1">All features are currently unlocked. Subscribe to continue after trial ends.</p>
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <AlertDescription className="text-red-900 dark:text-red-100">
                <strong>Trial Expired</strong> - Subscribe to access premium features
              </AlertDescription>
            </Alert>
          )}
        </Card>
      )}

      {/* Premium Features */}
      <Card className="mb-6 p-6">
        <h2 className="text-xl font-bold mb-4">Premium Features</h2>
        <div className="grid gap-3">
          {[
            { name: 'Wallet Tracker', desc: 'Track any wallet across all supported chains' },
            { name: 'Token Launch Calendar', desc: 'Submit and view upcoming token launches' },
            { name: 'Real-time Watchlist', desc: 'Get instant Telegram alerts for wallet transactions' },
            { name: 'Unlimited Scans', desc: 'No daily limits on wallet and token analysis' },
          ].map((feature, idx) => (
            <div key={idx} className="flex items-start gap-3 p-3 bg-muted rounded-lg">
              <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">{feature.name}</div>
                <div className="text-sm text-muted-foreground">{feature.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Payment Instructions */}
      {!userStatus?.isPremium && !userStatus?.pendingPaymentHash && (
        <Card className="p-6 border-2 border-primary">
          <h2 className="text-xl font-bold mb-4">Payment Instructions</h2>
          
          <div className="space-y-4">
            <div className="bg-muted p-4 rounded-lg">
              <div className="text-sm text-muted-foreground mb-2">STEP 1: Send BNB to this address</div>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-sm bg-background p-3 rounded border break-all">
                  {WALLET_ADDRESS}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(WALLET_ADDRESS)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-3 text-lg font-bold text-center p-3 bg-primary text-primary-foreground rounded">
                Amount: {PAYMENT_AMOUNT}
              </div>
            </div>

            <div className="bg-muted p-4 rounded-lg">
              <div className="text-sm text-muted-foreground mb-2">STEP 2: Paste your transaction hash</div>
              <div className="flex gap-2">
                <Input
                  placeholder="0x..."
                  value={paymentHash}
                  onChange={(e) => setPaymentHash(e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>

            <Button
              onClick={handleSubmitPayment}
              disabled={loading || !paymentHash}
              className="w-full h-12 text-base font-bold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit Payment'
              )}
            </Button>

            <Alert>
              <AlertDescription className="text-sm">
                <strong>Note:</strong> After submitting, your payment will be verified by an admin. 
                You'll receive a Telegram notification once approved. Premium access is valid for 30 days.
              </AlertDescription>
            </Alert>
          </div>
        </Card>
      )}

      {/* Free Tools Note */}
      <Card className="mt-6 p-6 bg-muted">
        <h3 className="font-bold mb-2">Free Tools Available</h3>
        <p className="text-sm text-muted-foreground">
          Token Analyzer and Audit tools are always free to use. No subscription required!
        </p>
      </Card>
    </div>
  )
}
