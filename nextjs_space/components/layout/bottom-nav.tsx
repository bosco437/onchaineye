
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
      className="fixed bottom-0 left-0 right-0 z-[9999] bg-background border-t shadow-lg"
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
      <div className="w-full max-w-full">
        <div className="flex items-center justify-around h-20 px-2 safe-area-inset-bottom">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center space-y-1 px-3 py-2 rounded-xl transition-all duration-200 min-w-[72px]",
                  isActive 
                    ? "text-primary" 
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.emoji ? (
                  <span className="text-2xl">{item.emoji}</span>
                ) : (
                  <Icon className={cn(
                    "h-6 w-6 transition-all",
                    isActive && "scale-110"
                  )} />
                )}
                <span className={cn(
                  "text-xs font-medium",
                  isActive && "font-semibold"
                )}>
                  {item.name}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
