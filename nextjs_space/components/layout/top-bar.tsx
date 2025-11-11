
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { LogOut, Terminal, User, Menu } from 'lucide-react';
import { TransactionAlerts } from '@/components/transaction-alerts';
import SideNav from './side-nav';

export default function TopBar() {
  const { data: session, status } = useSession() || {};
  const [isSideNavOpen, setIsSideNavOpen] = useState(false);

  // Only show top bar for authenticated users
  if (status === 'loading' || status === 'unauthenticated' || !session?.user) {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b-2 border-terminal-white bg-black backdrop-blur-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Left Side - Menu & Logo */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsSideNavOpen(true)}
                className="text-terminal-white hover:bg-terminal-white hover:text-black rounded p-2 transition-all border-2 border-terminal-white"
                aria-label="Open navigation menu"
              >
                <Menu className="h-6 w-6" />
              </button>
              
              <Link href="/dashboard" className="flex items-center gap-2 group">
                <Terminal className="h-7 w-7 text-terminal-white group-hover:animate-pulse" />
                <span className="text-xl font-bold text-terminal-white tracking-wider hidden sm:inline">
                  ONCHAINEYE
                </span>
              </Link>
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-4">
              <TransactionAlerts />
              
              {session.user.role === 'ADMIN' && (
                <div className="hidden sm:block px-2 py-1 bg-terminal-white text-black text-xs font-bold rounded">
                  ADMIN
                </div>
              )}

              <div className="hidden md:flex items-center gap-2 border border-terminal-white px-3 py-1 rounded">
                <User className="h-4 w-4 text-terminal-white" />
                <span className="text-sm text-terminal-white font-mono">
                  {session.user.email}
                </span>
              </div>

              <Button
                onClick={() => signOut({ callbackUrl: '/' })}
                variant="outline"
                size="sm"
                className="border-2 border-terminal-white text-terminal-white hover:bg-terminal-white hover:text-black font-mono"
              >
                <LogOut className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">LOGOUT</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Side Navigation */}
      <SideNav isOpen={isSideNavOpen} onClose={() => setIsSideNavOpen(false)} />
    </>
  );
}
