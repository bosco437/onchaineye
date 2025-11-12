
'use client'

import { useState, useEffect } from 'react'

export interface PremiumStatus {
  hasPremiumAccess: boolean
  isPremium: boolean
  isTrialActive: boolean
  trialEndsAt: Date | null
  premiumExpiresAt: Date | null
  trialMinutesLeft: number
  loading: boolean
}

export function usePremium(): PremiumStatus {
  const [status, setStatus] = useState<PremiumStatus>({
    hasPremiumAccess: false,
    isPremium: false,
    isTrialActive: false,
    trialEndsAt: null,
    premiumExpiresAt: null,
    trialMinutesLeft: 0,
    loading: true
  })

  useEffect(() => {
    fetchPremiumStatus()
  }, [])

  const fetchPremiumStatus = async () => {
    try {
      const res = await fetch('/api/profile')
      if (res.ok) {
        const profile = await res.json()
        
        const now = new Date()
        const trialEndsAt = profile.trialEndsAt ? new Date(profile.trialEndsAt) : null
        const premiumExpiresAt = profile.premiumExpiresAt ? new Date(profile.premiumExpiresAt) : null
        
        const isTrialActive = trialEndsAt && now < trialEndsAt
        const trialMinutesLeft = trialEndsAt 
          ? Math.max(0, Math.floor((trialEndsAt.getTime() - now.getTime()) / (1000 * 60)))
          : 0
        
        const hasPremiumAccess = profile.isPremium || isTrialActive || false
        
        setStatus({
          hasPremiumAccess,
          isPremium: profile.isPremium || false,
          isTrialActive: isTrialActive || false,
          trialEndsAt,
          premiumExpiresAt,
          trialMinutesLeft,
          loading: false
        })
      } else {
        setStatus(prev => ({ ...prev, loading: false }))
      }
    } catch (error) {
      console.error('Error fetching premium status:', error)
      setStatus(prev => ({ ...prev, loading: false }))
    }
  }

  return status
}
