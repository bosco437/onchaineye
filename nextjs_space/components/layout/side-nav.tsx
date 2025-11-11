
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Search, Shield, Wallet, Calendar, User, X, Home } from 'lucide-react';
import { useEffect } from 'react';

interface SideNavProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SideNav({ isOpen, onClose }: SideNavProps) {
  const pathname = usePathname();
  const { data: session, status } = useSession() || {};

  // Only show side nav for authenticated users
  if (status === 'loading' || status === 'unauthenticated' || !session?.user) {
    return null;
  }

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when drawer is open
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const navItems = [
    { href: '/dashboard', icon: Home, label: 'DASHBOARD' },
    { href: '/analyzer', icon: Search, label: 'ANALYZER' },
    { href: '/audit', icon: Shield, label: 'AUDIT' },
    { href: '/wallet', icon: Wallet, label: 'TRACKER' },
    { href: '/calendar', icon: Calendar, label: 'CALENDAR' },
    { href: '/profile', icon: User, label: 'PROFILE' },
  ];

  const handleClose = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Side Drawer */}
      <nav
        className={`fixed top-0 left-0 h-full w-56 bg-black border-r-2 border-terminal-white z-50 transform transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          boxShadow: isOpen ? '0 0 40px rgba(240, 240, 240, 0.3)' : 'none',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-3 border-b-2 border-terminal-white">
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-terminal-white animate-pulse rounded-full" />
            <span className="font-mono font-bold text-terminal-white text-sm">
              ONCHAINEYE
            </span>
          </div>
          <button
            onClick={handleClose}
            className="text-terminal-white hover:bg-terminal-white hover:text-black rounded p-1.5 transition-all"
            aria-label="Close navigation"
            type="button"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex flex-col p-2 gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={handleClose}
                className={`flex items-center gap-3 px-3 py-3 rounded font-mono font-bold text-xs transition-all ${
                  isActive
                    ? 'bg-terminal-white text-black shadow-terminal-glow'
                    : 'text-terminal-white hover:bg-terminal-white-dark hover:text-black border border-transparent hover:border-terminal-white'
                }`}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span>{item.label}</span>
                {isActive && (
                  <span className="ml-auto text-xs">{'>'}</span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-3 border-t-2 border-terminal-white">
          <div className="font-mono text-[10px] text-terminal-white-dark space-y-0.5">
            <div className="flex items-center gap-1.5">
              <div className="w-1 h-1 bg-green-500 rounded-full animate-pulse" />
              <span>ONLINE</span>
            </div>
            <div className="text-[9px] opacity-60 truncate">
              {session?.user?.email}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
