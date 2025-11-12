'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { ProtectedRoute } from '@/components/protected-route'
import { usePremium } from '@/hooks/use-premium'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Calendar, Plus, Clock, ExternalLink, Bell, CheckCircle2, XCircle, Loader2, Trash2, Lock, Check } from 'lucide-react'
import { toast } from 'sonner'
import { format } from 'date-fns'

interface TokenLaunch {
  id: string
  projectName: string
  twitterUrl: string
  telegramUrl: string
  chain: string
  launchDate: string
  logoImage?: string | null
  contractAddress?: string
  ticker?: string
  status: string
  paymentVerified: boolean
  notificationSent: boolean
  user?: {
    name: string
    email: string
  }
}

function CalendarPageContent() {
  const { data: session } = useSession() || {}
  const router = useRouter()
  const premiumStatus = usePremium()
  const [upcomingLaunches, setUpcomingLaunches] = useState<TokenLaunch[]>([])
  const [launchedTokens, setLaunchedTokens] = useState<TokenLaunch[]>([])
  const [pendingApprovals, setPendingApprovals] = useState<TokenLaunch[]>([])
  const [mySubmissions, setMySubmissions] = useState<TokenLaunch[]>([])
  const [loading, setLoading] = useState(true)
  const [submissionOpen, setSubmissionOpen] = useState(false)
  const [contractUpdateOpen, setContractUpdateOpen] = useState(false)
  const [selectedLaunch, setSelectedLaunch] = useState<TokenLaunch | null>(null)
  const [notifications, setNotifications] = useState<any[]>([])

  // Form states
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string>('')
  const [formData, setFormData] = useState({
    projectName: '',
    twitterUrl: '',
    telegramUrl: '',
    chain: 'SOLANA',
    launchDate: '',
    launchTime: '',
    paymentTxHash: ''
  })
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string>('')
  
  // Tab control state
  const [activeTab, setActiveTab] = useState('upcoming')

  // Contract update form
  const [contractData, setContractData] = useState({
    contractAddress: '',
    ticker: ''
  })

  useEffect(() => {
    fetchLaunches()
    checkNotifications()
    
    // Poll for notifications every 5 minutes
    const interval = setInterval(checkNotifications, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const fetchLaunches = async () => {
    try {
      setLoading(true)
      
      const [upcomingRes, launchedRes, mySubsRes, pendingRes] = await Promise.all([
        fetch('/api/launches?status=upcoming'),
        fetch('/api/launches?status=launched'),
        fetch('/api/launches?mySubmissions=true'),
        session?.user?.role === 'ADMIN' 
          ? fetch('/api/launches?status=pending')
          : Promise.resolve({ json: async () => ({ launches: [] }) })
      ])

      const [upcoming, launched, mySubs, pending] = await Promise.all([
        upcomingRes.json(),
        launchedRes.json(),
        mySubsRes.json(),
        pendingRes.json()
      ])

      setUpcomingLaunches(upcoming.launches || [])
      setLaunchedTokens(launched.launches || [])
      setMySubmissions(mySubs.launches || [])
      setPendingApprovals(pending.launches || [])
    } catch (error) {
      console.error('Error fetching launches:', error)
      toast.error('Failed to load launches')
    } finally {
      setLoading(false)
    }
  }

  const checkNotifications = async () => {
    try {
      const res = await fetch('/api/launches/notifications')
      if (res.ok) {
        const data = await res.json()
        if (data.notifications && data.notifications.length > 0) {
          setNotifications(data.notifications)
          data.notifications.forEach((notif: any) => {
            toast.info(`Your ${notif.projectName} launch is ready! Please add contract details.`, {
              duration: 10000,
              action: {
                label: 'Add Details',
                onClick: () => {
                  setSelectedLaunch(notif)
                  setContractUpdateOpen(true)
                }
              }
            })
          })
        }
      }
    } catch (error) {
      console.error('Error checking notifications:', error)
    }
  }

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file')
        return
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size must be less than 5MB')
        return
      }
      
      setLogoFile(file)
      
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setLogoPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    
    if (!formData.projectName || !formData.twitterUrl || !formData.telegramUrl || 
        !formData.launchDate || !formData.launchTime || !formData.paymentTxHash) {
      const errorMsg = 'Please fill in all fields'
      setFormError(errorMsg)
      toast.error(errorMsg)
      return
    }

    // Validate transaction hash format (should be 0x + 64 hex chars for BNB Smart Chain)
    if (!formData.paymentTxHash.startsWith('0x') || formData.paymentTxHash.length !== 66) {
      const errorMsg = 'Invalid transaction hash format. BNB Smart Chain transaction hashes should start with "0x" and be 66 characters long.'
      setFormError(errorMsg)
      toast.error(errorMsg, { duration: 10000 })
      return
    }

    setSubmitting(true)

    try {
      const launchDateTime = new Date(`${formData.launchDate}T${formData.launchTime}`)
      
      // Create FormData for file upload
      const formDataToSend = new FormData()
      formDataToSend.append('projectName', formData.projectName)
      formDataToSend.append('twitterUrl', formData.twitterUrl)
      formDataToSend.append('telegramUrl', formData.telegramUrl)
      formDataToSend.append('chain', formData.chain)
      formDataToSend.append('launchDate', launchDateTime.toISOString())
      formDataToSend.append('paymentTxHash', formData.paymentTxHash)
      
      if (logoFile) {
        formDataToSend.append('logo', logoFile)
      }
      
      const res = await fetch('/api/launches', {
        method: 'POST',
        body: formDataToSend
      })

      const data = await res.json()

      if (!res.ok) {
        console.error('Launch submission error:', data)
        const errorMessage = data.error || 'Failed to submit launch'
        const errorDetails = data.details || 'Please check your payment transaction hash and try again'
        
        setFormError(`${errorMessage}. ${errorDetails}`)
        toast.error(errorMessage, {
          duration: 10000,
          description: errorDetails
        })
        return
      }

      toast.success(data.message || 'Launch submitted successfully!', {
        duration: 5000,
        description: 'Your submission is pending admin approval'
      })
      setSubmissionOpen(false)
      setFormError('')
      setFormData({
        projectName: '',
        twitterUrl: '',
        telegramUrl: '',
        chain: 'SOLANA',
        launchDate: '',
        launchTime: '',
        paymentTxHash: ''
      })
      setLogoFile(null)
      setLogoPreview('')
      fetchLaunches()
    } catch (error: any) {
      console.error('Submit error:', error)
      const errorMessage = 'Failed to submit launch. ' + (error.message || 'Please check your connection and try again.')
      setFormError(errorMessage)
      toast.error('Failed to submit launch', {
        duration: 10000,
        description: error.message || 'Please check your connection and try again'
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleContractUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedLaunch || !contractData.contractAddress || !contractData.ticker) {
      toast.error('Please provide contract address and ticker')
      return
    }

    setSubmitting(true)

    try {
      const res = await fetch(`/api/launches/${selectedLaunch.id}/contract`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contractData)
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Failed to update contract')
        return
      }

      toast.success('Contract details updated successfully!')
      setContractUpdateOpen(false)
      setContractData({ contractAddress: '', ticker: '' })
      setSelectedLaunch(null)
      fetchLaunches()
    } catch (error) {
      toast.error('Failed to update contract')
    } finally {
      setSubmitting(false)
    }
  }

  const handleApproval = async (launchId: string, action: 'approve' | 'reject') => {
    try {
      const res = await fetch(`/api/launches/${launchId}/approve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Failed to update launch')
        return
      }

      toast.success(data.message)
      fetchLaunches()
    } catch (error) {
      toast.error('Failed to update launch')
    }
  }

  const handleDelete = async (launchId: string, projectName: string) => {
    if (!confirm(`Are you sure you want to delete "${projectName}"? This action cannot be undone.`)) {
      return
    }

    try {
      const res = await fetch(`/api/launches/${launchId}/approve`, {
        method: 'DELETE'
      })

      const data = await res.json()

      if (!res.ok) {
        toast.error(data.error || 'Failed to delete launch')
        return
      }

      toast.success(data.message)
      fetchLaunches()
    } catch (error) {
      toast.error('Failed to delete launch')
    }
  }

  // Component to display logo with signed URL
  const LogoImage = ({ logoKey }: { logoKey: string }) => {
    const [imageUrl, setImageUrl] = useState<string>('')
    const [loading, setLoading] = useState(true)
    
    useEffect(() => {
      const fetchImageUrl = async () => {
        try {
          const res = await fetch(`/api/images?key=${encodeURIComponent(logoKey)}`)
          const data = await res.json()
          if (data.url) {
            setImageUrl(data.url)
          }
        } catch (error) {
          console.error('Failed to load image:', error)
        } finally {
          setLoading(false)
        }
      }
      
      fetchImageUrl()
    }, [logoKey])
    
    if (loading) {
      return (
        <div className="w-16 h-16 bg-muted rounded-lg animate-pulse" />
      )
    }
    
    if (!imageUrl) {
      return null
    }
    
    return (
      <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-muted border border-border">
        <Image 
          src={imageUrl} 
          alt="Project logo" 
          fill 
          className="object-cover"
          sizes="64px"
        />
      </div>
    )
  }

  const LaunchCard = ({ launch }: { launch: TokenLaunch }) => {
    const launchDate = new Date(launch.launchDate)
    const isLaunched = launchDate < new Date()
    
    return (
      <Card className="border-2 shadow-lg">
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 flex-1">
              {launch.logoImage && <LogoImage logoKey={launch.logoImage} />}
              <div className="flex-1 min-w-0">
                <CardTitle className="text-xl truncate">{launch.projectName}</CardTitle>
                <CardDescription className="flex items-center gap-2 mt-2 flex-wrap">
                  <Badge variant="outline">{launch.chain}</Badge>
                  {launch.status === 'PENDING' && <Badge variant="secondary">Pending Approval</Badge>}
                  {launch.status === 'REJECTED' && <Badge variant="destructive">Rejected</Badge>}
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground whitespace-nowrap">
              <Clock className="h-4 w-4" />
              {format(launchDate, 'MMM dd, yyyy HH:mm')}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-2">
              {launch.twitterUrl && (
                <Button variant="outline" size="default" asChild>
                  <a href={launch.twitterUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Twitter
                  </a>
                </Button>
              )}
              {launch.telegramUrl && (
                <Button variant="outline" size="default" asChild>
                  <a href={launch.telegramUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4 mr-1" />
                    Telegram
                  </a>
                </Button>
              )}
            </div>
            
            {launch.contractAddress && launch.ticker && (
              <div className="p-3 bg-muted rounded-lg space-y-1">
                <p className="text-sm font-medium">Contract Details:</p>
                <p className="text-xs font-mono">{launch.contractAddress}</p>
                <p className="text-sm">Ticker: <strong>{launch.ticker}</strong></p>
              </div>
            )}

            {isLaunched && !launch.contractAddress && launch.status === 'APPROVED' && 
             session?.user?.id === launch.user?.email && (
              <Button 
                size="default" 
                onClick={() => {
                  setSelectedLaunch(launch)
                  setContractUpdateOpen(true)
                }}
              >
                <Bell className="h-4 w-4 mr-2" />
                Add Contract Details
              </Button>
            )}

            {session?.user?.role === 'ADMIN' && launch.status === 'PENDING' && (
              <div className="flex gap-2 pt-2">
                <Button 
                  size="default" 
                  variant="default"
                  onClick={() => handleApproval(launch.id, 'approve')}
                >
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  Approve
                </Button>
                <Button 
                  size="default" 
                  variant="destructive"
                  onClick={() => handleApproval(launch.id, 'reject')}
                >
                  <XCircle className="h-4 w-4 mr-1" />
                  Reject
                </Button>
                <Button 
                  size="default" 
                  variant="outline"
                  className="border-red-500 text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
                  onClick={() => handleDelete(launch.id, launch.projectName)}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete
                </Button>
              </div>
            )}

            {session?.user?.role === 'ADMIN' && launch.status !== 'PENDING' && (
              <div className="pt-2">
                <Button 
                  size="default" 
                  variant="outline"
                  className="border-red-500 text-red-500 hover:bg-red-50 dark:hover:bg-red-950 w-full"
                  onClick={() => handleDelete(launch.id, launch.projectName)}
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete Event
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  // Show loading while checking premium status
  if (premiumStatus.loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-terminal-white" />
      </div>
    )
  }

  // Show premium required page if no access
  if (!premiumStatus.hasPremiumAccess) {
    return (
      <div className="min-h-screen bg-black text-terminal-white pb-24">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Card className="border-2 border-yellow-500 bg-black/80">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <Lock className="h-16 w-16 text-yellow-500" />
              </div>
              <CardTitle className="text-2xl text-yellow-500 font-mono">PREMIUM FEATURE</CardTitle>
              <CardDescription className="text-lg mt-2">
                Token Launch Calendar requires a premium subscription
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert className="bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800">
                <AlertDescription className="text-center">
                  <strong>Your free trial has expired.</strong><br />
                  Subscribe to premium to submit and view token launches.
                </AlertDescription>
              </Alert>

              <div className="bg-muted p-4 rounded-lg space-y-3">
                <h3 className="font-bold text-center">Premium Benefits</h3>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>Submit your token launches to the calendar</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>View all upcoming and launched tokens</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>Get notified of new token launches via Telegram</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" />
                    <span>Access full wallet tracking and watchlist features</span>
                  </li>
                </ul>
              </div>

              <Button
                onClick={() => router.push('/premium')}
                className="w-full h-12 text-lg font-bold"
              >
                Subscribe to Premium
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                Only 0.02 BNB for 30 days of full access
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 pb-24 bg-black text-terminal-white min-h-screen">
      <div className="space-y-8">
        {/* Trial Warning Banner */}
        {premiumStatus.isTrialActive && !premiumStatus.isPremium && (
          <Alert className="bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800">
            <AlertDescription className="flex items-center justify-between">
              <div>
                <strong>Free Trial Active:</strong> {premiumStatus.trialMinutesLeft} minutes remaining
              </div>
              <Button
                size="sm"
                onClick={() => router.push('/premium')}
              >
                Subscribe Now
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <div className="flex items-center justify-between border-2 border-terminal-white p-6 bg-black/50 shadow-terminal-glow-sm">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold flex items-center gap-3 font-mono tracking-wider text-terminal-white break-words">
              <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-terminal-white animate-pulse" />
              {'>'} LAUNCH CALENDAR
            </h1>
            <p className="text-terminal-white/70 mt-2 font-mono text-sm">
              Token deployment schedule and submissions
            </p>
          </div>
          
          <Dialog open={submissionOpen} onOpenChange={setSubmissionOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="bg-terminal-white text-black hover:bg-terminal-white/90 border-2 border-terminal-white shadow-terminal-glow-sm font-mono font-bold">
                <Plus className="h-5 w-5 mr-2" />
                LIST COIN
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Submit Token Launch</DialogTitle>
                <DialogDescription>
                  Fill in the details below and pay 0.01 BNB to list your token launch
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="projectName">Project Name *</Label>
                  <Input
                    id="projectName"
                    value={formData.projectName}
                    onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                    placeholder="Enter project name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="twitterUrl">Twitter/X Link *</Label>
                  <Input
                    id="twitterUrl"
                    type="url"
                    value={formData.twitterUrl}
                    onChange={(e) => setFormData({ ...formData, twitterUrl: e.target.value })}
                    placeholder="https://twitter.com/your-project"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="telegramUrl">Telegram Community Link *</Label>
                  <Input
                    id="telegramUrl"
                    type="url"
                    value={formData.telegramUrl}
                    onChange={(e) => setFormData({ ...formData, telegramUrl: e.target.value })}
                    placeholder="https://t.me/your-community"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="logo">Project Logo (Optional)</Label>
                  <Input
                    id="logo"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoChange}
                    className="cursor-pointer"
                  />
                  {logoPreview && (
                    <div className="mt-2 relative w-24 h-24 border border-border rounded-lg overflow-hidden">
                      <img 
                        src={logoPreview} 
                        alt="Logo preview" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Upload your project logo (max 5MB, JPG, PNG, GIF, or WebP)
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="chain">Blockchain *</Label>
                  <Select value={formData.chain} onValueChange={(value) => setFormData({ ...formData, chain: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select blockchain" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ETHEREUM">Ethereum</SelectItem>
                      <SelectItem value="BSC">BNB Chain</SelectItem>
                      <SelectItem value="BASE">Base</SelectItem>
                      <SelectItem value="SOLANA">Solana</SelectItem>
                      <SelectItem value="ARBITRUM">Arbitrum</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="launchDate">Launch Date *</Label>
                    <Input
                      id="launchDate"
                      type="date"
                      value={formData.launchDate}
                      onChange={(e) => setFormData({ ...formData, launchDate: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="launchTime">Launch Time *</Label>
                    <Input
                      id="launchTime"
                      type="time"
                      value={formData.launchTime}
                      onChange={(e) => setFormData({ ...formData, launchTime: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <p className="text-sm font-medium mb-2">Payment Required: 0.01 BNB</p>
                  <p className="text-xs text-muted-foreground mb-2">
                    Send 0.01 BNB to the following address on BNB Smart Chain:
                  </p>
                  <code className="block p-2 bg-background rounded text-xs font-mono break-all">
                    0xeACb3D7b1782E6eBc25E048C6BAFbbDEf4972955
                  </code>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="paymentTxHash">Payment Transaction Hash *</Label>
                  <Input
                    id="paymentTxHash"
                    value={formData.paymentTxHash}
                    onChange={(e) => setFormData({ ...formData, paymentTxHash: e.target.value })}
                    placeholder="Enter your BNB Smart Chain transaction hash"
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Paste the transaction hash after sending 0.01 BNB (starts with 0x)
                  </p>
                </div>

                {formError && (
                  <div className="p-4 bg-red-50 dark:bg-red-950 rounded-lg border border-red-200 dark:border-red-800">
                    <p className="text-sm text-red-600 dark:text-red-400">{formError}</p>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => {
                    setSubmissionOpen(false)
                    setFormError('')
                  }}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Submit for Approval
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="w-full">
          <div className="flex gap-2 border-b border-terminal-green-dark mb-6">
            <button
              onClick={() => setActiveTab('upcoming')}
              className={cn(
                "px-4 py-2 font-mono transition-colors",
                activeTab === 'upcoming' 
                  ? "border-b-2 border-terminal-green text-terminal-green" 
                  : "text-terminal-green-dark hover:text-terminal-green"
              )}
            >
              Upcoming
            </button>
            <button
              onClick={() => setActiveTab('launched')}
              className={cn(
                "px-4 py-2 font-mono transition-colors",
                activeTab === 'launched' 
                  ? "border-b-2 border-terminal-green text-terminal-green" 
                  : "text-terminal-green-dark hover:text-terminal-green"
              )}
            >
              Launched
            </button>
            <button
              onClick={() => setActiveTab('my-submissions')}
              className={cn(
                "px-4 py-2 font-mono transition-colors",
                activeTab === 'my-submissions' 
                  ? "border-b-2 border-terminal-green text-terminal-green" 
                  : "text-terminal-green-dark hover:text-terminal-green"
              )}
            >
              My Submissions
            </button>
            {session?.user?.role === 'ADMIN' && (
              <button
                onClick={() => setActiveTab('pending')}
                className={cn(
                  "px-4 py-2 font-mono transition-colors",
                  activeTab === 'pending' 
                    ? "border-b-2 border-terminal-green text-terminal-green" 
                    : "text-terminal-green-dark hover:text-terminal-green"
                )}
              >
                Pending ({pendingApprovals.length})
              </button>
            )}
          </div>

          {activeTab === 'upcoming' && (
            <div className="mt-6">
              {loading ? (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 animate-spin mx-auto" />
              </div>
            ) : upcomingLaunches.length === 0 ? (
              <Card className="border-2 shadow-lg">
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No upcoming launches yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {upcomingLaunches.map((launch) => (
                  <LaunchCard key={launch.id} launch={launch} />
                ))}
              </div>
            )}
            </div>
          )}

          {activeTab === 'launched' && (
            <div className="mt-6">
              {loading ? (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 animate-spin mx-auto" />
              </div>
            ) : launchedTokens.length === 0 ? (
              <Card className="border-2 shadow-lg">
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No launched tokens yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {launchedTokens.map((launch) => (
                  <LaunchCard key={launch.id} launch={launch} />
                ))}
              </div>
            )}
            </div>
          )}

          {activeTab === 'my-submissions' && (
            <div className="mt-6">
            {loading ? (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 animate-spin mx-auto" />
              </div>
            ) : mySubmissions.length === 0 ? (
              <Card className="border-2 shadow-lg">
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">You haven't submitted any launches yet</p>
                  <Button className="mt-4" onClick={() => setSubmissionOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Submit Your First Launch
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {mySubmissions.map((launch) => (
                  <LaunchCard key={launch.id} launch={launch} />
                ))}
              </div>
            )}
            </div>
          )}

          {session?.user?.role === 'ADMIN' && activeTab === 'pending' && (
            <div className="mt-6">
              {loading ? (
                <div className="text-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto" />
                </div>
              ) : pendingApprovals.length === 0 ? (
                <Card className="border-2 shadow-lg">
                  <CardContent className="py-12 text-center">
                    <p className="text-muted-foreground">No pending approvals</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {pendingApprovals.map((launch) => (
                    <LaunchCard key={launch.id} launch={launch} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Contract Update Dialog */}
      <Dialog open={contractUpdateOpen} onOpenChange={setContractUpdateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Contract Details</DialogTitle>
            <DialogDescription>
              Your token has launched! Please add the contract address and ticker.
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleContractUpdate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="contractAddress">Contract Address *</Label>
              <Input
                id="contractAddress"
                value={contractData.contractAddress}
                onChange={(e) => setContractData({ ...contractData, contractAddress: e.target.value })}
                placeholder="Enter contract address"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ticker">Token Ticker/Symbol *</Label>
              <Input
                id="ticker"
                value={contractData.ticker}
                onChange={(e) => setContractData({ ...contractData, ticker: e.target.value })}
                placeholder="e.g., BTC, ETH"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => setContractUpdateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Update Contract
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function CalendarPage() {
  return (
    <ProtectedRoute>
      <CalendarPageContent />
    </ProtectedRoute>
  )
}
