
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Search, Shield, Wallet, Calendar, User } from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
  { 
    name: 'Analyze', 
    href: '/analyzer', 
    icon: Search,
    emoji: '🔎'
  },
  { 
    name: 'Audit', 
    href: '/audit', 
    icon: Shield,
  },
  { 
    name: 'Tracker', 
    href: '/wallet', 
    icon: Wallet,
  },
  { 
    name: 'Calendar', 
    href: '/calendar', 
    icon: Calendar,
  },
  { 
    name: 'Profile', 
    href: '/dashboard', 
    icon: User,
  },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-[9999]"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        width: '100%',
        WebkitBackfaceVisibility: 'hidden',
        backfaceVisibility: 'hidden',
        transform: 'translateZ(0)',
        willChange: 'transform',
        WebkitTransform: 'translateZ(0)',
        isolation: 'isolate'
      }}
    >
      <div className="w-full max-w-full px-3 pb-4 pt-2">
        <div 
          className="mx-auto max-w-2xl bg-background/95 backdrop-blur-xl border-2 rounded-3xl shadow-2xl p-2"
          style={{
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08)'
          }}
        >
          <div className="flex items-center justify-around safe-area-inset-bottom">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              const Icon = item.icon
              
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center justify-center space-y-1 px-2 py-2 rounded-xl transition-all duration-300 flex-1 max-w-[70px]",
                    isActive 
                      ? "text-primary bg-primary/10" 
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  )}
                >
                  {item.emoji ? (
                    <span className="text-xl">{item.emoji}</span>
                  ) : (
                    <Icon className={cn(
                      "h-5 w-5 transition-all",
                      isActive && "scale-110"
                    )} />
                  )}
                  <span className={cn(
                    "text-xs font-medium leading-tight",
                    isActive && "font-semibold"
                  )}>
                    {item.name}
                  </span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}
