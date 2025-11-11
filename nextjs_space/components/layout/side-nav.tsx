
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Search, Shield, Wallet, Calendar, User, X, Home } from 'lucide-react';
import { useEffect, useCallback } from 'react';

interface SideNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SideNav({ isOpen, onClose }: SideNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession() || {};

  // Only show side nav for authenticated users
  if (status === 'loading' || status === 'unauthenticated' || !session?.user) {
    return null;
  }

  const handleNavClick = useCallback((href: string) => {
    onClose();
    router.push(href);
  }, [onClose, router]);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        console.log('ESC pressed - closing drawer');
        onClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const navItems = [
    { href: '/dashboard', icon: Home, label: 'HOME' },
    { href: '/analyzer', icon: Search, label: 'ANALYZER' },
    { href: '/audit', icon: Shield, label: 'AUDIT' },
    { href: '/wallet', icon: Wallet, label: 'WALLET' },
    { href: '/calendar', icon: Calendar, label: 'CALENDAR' },
    { href: '/profile', icon: User, label: 'PROFILE' },
  ];

  const handleClose = useCallback((e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    console.log('Close triggered');
    onClose();
  }, [onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
        onClick={handleClose}
        role="button"
        tabIndex={-1}
        aria-label="Close navigation"
      />

      {/* Side Drawer - Narrower for mobile (160px / 40% of typical mobile width) */}
      <nav
        className="fixed top-0 left-0 h-full w-40 bg-black border-r border-terminal-white z-50"
        style={{
          boxShadow: '0 0 30px rgba(240, 240, 240, 0.2)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-2 py-2 border-b border-terminal-white">
          <div className="flex items-center gap-1">
            <div className="w-1 h-1 bg-terminal-white animate-pulse rounded-full" />
            <span className="font-mono font-bold text-terminal-white text-[10px]">
              ONCHAINEYE
            </span>
          </div>
          <button
            onClick={handleClose}
            className="text-terminal-white hover:bg-terminal-white hover:text-black rounded p-1 transition-all flex-shrink-0"
            aria-label="Close"
            type="button"
          >
            <X className="h-3 w-3" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex flex-col p-1 gap-0.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <button
                key={item.href}
                onClick={() => handleNavClick(item.href)}
                className={`flex items-center gap-1.5 px-1.5 py-2 rounded font-mono font-bold text-[9px] transition-all text-left ${
                  isActive
                    ? 'bg-terminal-white text-black'
                    : 'text-terminal-white hover:bg-terminal-white/10'
                }`}
              >
                <Icon className="h-3.5 w-3.5 flex-shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 px-2 py-1.5 border-t border-terminal-white">
          <div className="font-mono text-[8px] text-terminal-white-dark space-y-0.5">
            <div className="flex items-center gap-1">
              <div className="w-0.5 h-0.5 bg-green-500 rounded-full animate-pulse flex-shrink-0" />
              <span>ONLINE</span>
            </div>
            <div className="text-[7px] opacity-50 truncate">
              {session?.user?.email}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
