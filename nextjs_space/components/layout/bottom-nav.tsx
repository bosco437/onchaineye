
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Search, Shield, Wallet, Calendar, User } from 'lucide-react';

export default function BottomNav() {
  const pathname = usePathname();
  const { data: session, status } = useSession() || {};

  // Only show bottom nav for authenticated users
  if (status === 'loading' || status === 'unauthenticated' || !session?.user) {
    return null;
  }

  const navItems = [
    { href: '/analyzer', icon: Search, label: 'ANALYZE' },
    { href: '/audit', icon: Shield, label: 'AUDIT' },
    { href: '/wallet', icon: Wallet, label: 'TRACKER' },
    { href: '/calendar', icon: Calendar, label: 'CALENDAR' },
    { href: '/profile', icon: User, label: 'PROFILE' },
  ];

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-50 border-t-2 border-terminal-white bg-black"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom)',
        transform: 'translateZ(0)', // Force GPU acceleration for better mobile performance
        WebkitTransform: 'translateZ(0)'
      }}
    >
      <div className="w-full px-4">
        <div className="flex items-center justify-around py-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded transition-all ${
                  isActive
                    ? 'bg-terminal-white text-black shadow-terminal-glow-sm'
                    : 'text-terminal-white hover:bg-terminal-white-darker'
                }`}
              >
                <Icon className="h-6 w-6" />
                <span className="text-xs font-mono font-bold">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
