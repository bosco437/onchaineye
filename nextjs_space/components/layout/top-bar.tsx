
'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { LogOut, Terminal, User } from 'lucide-react';
import { TransactionAlerts } from '@/components/transaction-alerts';

export default function TopBar() {
  const { data: session } = useSession() || {};

  return (
    <header className="sticky top-0 z-50 border-b-2 border-terminal-green bg-black backdrop-blur-sm">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <Terminal className="h-7 w-7 text-terminal-green group-hover:animate-pulse" />
            <span className="text-xl font-bold text-terminal-green tracking-wider">
              ONCHAINEYE
            </span>
          </Link>

          {/* Right Side */}
          <div className="flex items-center gap-4">
            {session?.user ? (
              <>
                <TransactionAlerts />
                
                {session.user.role === 'ADMIN' && (
                  <div className="hidden sm:block px-2 py-1 bg-terminal-green text-black text-xs font-bold rounded">
                    ADMIN
                  </div>
                )}

                <div className="hidden sm:flex items-center gap-2 border border-terminal-green px-3 py-1 rounded">
                  <User className="h-4 w-4 text-terminal-green" />
                  <span className="text-sm text-terminal-green font-mono">
                    {session.user.email}
                  </span>
                </div>

                <Button
                  onClick={() => signOut()}
                  variant="outline"
                  size="sm"
                  className="border-2 border-terminal-green text-terminal-green hover:bg-terminal-green hover:text-black font-mono"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">LOGOUT</span>
                </Button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/auth/login">
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-2 border-terminal-green text-terminal-green hover:bg-terminal-green hover:text-black font-mono"
                  >
                    LOGIN
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button
                    size="sm"
                    className="bg-terminal-green text-black hover:bg-terminal-green-light font-mono"
                  >
                    REGISTER
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
