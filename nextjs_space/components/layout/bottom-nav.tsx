
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Shield, Activity, Calendar, User } from 'lucide-react';

export default function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { href: '/analyzer', icon: Search, label: 'ANALYZE' },
    { href: '/audit', icon: Shield, label: 'AUDIT' },
    { href: '/wallet', icon: Activity, label: 'TRACKER' },
    { href: '/calendar', icon: Calendar, label: 'CALENDAR' },
    { href: '/profile', icon: User, label: 'PROFILE' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t-2 border-terminal-green bg-black backdrop-blur-sm">
      <div className="container mx-auto px-4">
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
                    ? 'bg-terminal-green text-black shadow-terminal-glow-sm'
                    : 'text-terminal-green hover:bg-terminal-green-darker'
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
