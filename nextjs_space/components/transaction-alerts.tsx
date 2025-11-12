
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Bell, X, ExternalLink, Check, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CHAIN_CONFIGS } from '@/lib/ethereum';
import { toast } from 'sonner';

interface Alert {
  id: string;
  txHash: string;
  chain: string;
  fromAddress: string;
  toAddress: string;
  value: string;
  tokenSymbol: string | null;
  tokenAmount: string | null;
  txType: string;
  timestamp: string;
  isRead: boolean;
  watchlist: {
    address: string;
    chain: string;
    name: string | null;
    type: string;
  };
}

export function TransactionAlerts() {
  const { data: session } = useSession() || {};
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch alerts when component mounts or sheet opens
  useEffect(() => {
    if (session?.user && isOpen) {
      fetchAlerts();
    }
  }, [session, isOpen]);

  // Poll for new alerts every 30 seconds
  useEffect(() => {
    if (!session?.user) return;

    const pollInterval = setInterval(() => {
      checkForNewTransactions();
      fetchUnreadCount();
    }, 30000); // 30 seconds

    // Initial fetch
    fetchUnreadCount();
    checkForNewTransactions();

    return () => clearInterval(pollInterval);
  }, [session]);

  const fetchAlerts = async () => {
    try {
      const response = await fetch('/api/watchlist/alerts');
      if (response.ok) {
        const data = await response.json();
        setAlerts(data);
        setUnreadCount(data.filter((a: Alert) => !a.isRead).length);
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await fetch('/api/watchlist/alerts?unreadOnly=true');
      if (response.ok) {
        const data = await response.json();
        setUnreadCount(data.length);
      }
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const checkForNewTransactions = async () => {
    try {
      const response = await fetch('/api/watchlist/check', {
        method: 'POST',
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.newAlerts > 0) {
          toast.success(`${data.newAlerts} new transaction${data.newAlerts > 1 ? 's' : ''} detected!`);
          fetchUnreadCount();
          if (isOpen) {
            fetchAlerts();
          }
        }
      }
    } catch (error) {
      console.error('Error checking for new transactions:', error);
    }
  };

  const markAsRead = async (alertIds: string[]) => {
    try {
      const response = await fetch('/api/watchlist/alerts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertIds }),
      });

      if (response.ok) {
        setAlerts(prev => 
          prev.map(alert => 
            alertIds.includes(alert.id) ? { ...alert, isRead: true } : alert
          )
        );
        setUnreadCount(prev => Math.max(0, prev - alertIds.length));
      }
    } catch (error) {
      console.error('Error marking alerts as read:', error);
      toast.error('Failed to mark alerts as read');
    }
  };

  const markAllAsRead = async () => {
    const unreadIds = alerts.filter(a => !a.isRead).map(a => a.id);
    if (unreadIds.length > 0) {
      await markAsRead(unreadIds);
      toast.success('All alerts marked as read');
    }
  };

  const clearReadAlerts = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/watchlist/alerts', {
        method: 'DELETE',
      });

      if (response.ok) {
        setAlerts(prev => prev.filter(a => !a.isRead));
        toast.success('Read alerts cleared');
      }
    } catch (error) {
      console.error('Error clearing alerts:', error);
      toast.error('Failed to clear alerts');
    } finally {
      setLoading(false);
    }
  };

  const formatAmount = (value: string, tokenAmount: string | null, tokenSymbol: string | null) => {
    if (tokenAmount && tokenSymbol) {
      return `${tokenAmount} $${tokenSymbol}`;
    }
    const ethValue = parseFloat(value) / 1e18;
    if (ethValue === 0) return 'Token Transfer';
    return `${ethValue.toFixed(6)} ETH`;
  };

  const getTxTypeColor = (txType: string) => {
    switch (txType) {
      case 'BUY':
        return 'bg-green-500/10 text-green-600 border-green-500/20';
      case 'SELL':
        return 'bg-red-500/10 text-red-600 border-red-500/20';
      case 'RECEIVE':
        return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      case 'SEND':
        return 'bg-orange-500/10 text-orange-600 border-orange-500/20';
      case 'TOKEN_TRANSFER':
        return 'bg-purple-500/10 text-purple-600 border-purple-500/20';
      default:
        return 'bg-gray-500/10 text-gray-600 border-gray-500/20';
    }
  };

  const getTxTypeLabel = (txType: string) => {
    switch (txType) {
      case 'BUY':
        return '🟢 BUY';
      case 'SELL':
        return '🔴 SELL';
      case 'RECEIVE':
        return '📥 RECEIVE';
      case 'SEND':
        return '📤 SEND';
      default:
        return txType.replace('_', ' ');
    }
  };

  const getExplorerUrl = (chain: string, txHash: string) => {
    // Handle Solana specifically
    if (chain === 'SOLANA' || chain === 'solana') {
      return `https://solscan.io/tx/${txHash}`;
    }
    
    // Handle EVM chains
    const chainConfig = Object.values(CHAIN_CONFIGS).find(
      c => c.name.toUpperCase() === chain || c.id === chain.toLowerCase()
    );
    return chainConfig ? `${chainConfig.explorerUrl}/tx/${txHash}` : '#';
  };

  if (!session?.user) {
    return null;
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="sm" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-semibold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg" style={{ WebkitTextSizeAdjust: '100%', textSizeAdjust: '100%' }}>
        <SheetHeader>
          <SheetTitle className="text-lg">Transaction Alerts</SheetTitle>
          <SheetDescription className="text-base">
            Real-time notifications for your watched wallets
          </SheetDescription>
        </SheetHeader>

        <div className="mt-4 space-y-2">
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="flex-1"
            >
              <Check className="h-4 w-4 mr-2" />
              Mark All Read
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={clearReadAlerts}
              disabled={loading || alerts.filter(a => a.isRead).length === 0}
              className="flex-1"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear Read
            </Button>
          </div>
        </div>

        <ScrollArea className="h-[calc(100vh-200px)] mt-4">
          {alerts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-base">No transaction alerts yet</p>
              <p className="text-sm mt-2">
                Add wallets to your watchlist to receive alerts
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-4 rounded-lg border ${
                    !alert.isRead ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800' : 'bg-background'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className={`${getTxTypeColor(alert.txType)} font-semibold`}>
                        {getTxTypeLabel(alert.txType)}
                      </Badge>
                      <Badge variant="outline" className="bg-muted">{alert.chain}</Badge>
                      {!alert.isRead && (
                        <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => markAsRead([alert.id])}
                      disabled={alert.isRead}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-2.5 text-sm md:text-sm" style={{ WebkitTextSizeAdjust: '100%' }}>
                    <div>
                      <span className="text-muted-foreground font-medium text-sm">Wallet:</span>
                      <p className="font-mono text-sm mt-0.5 break-all">
                        {alert.watchlist.name || alert.watchlist.address.slice(0, 10) + '...'}
                      </p>
                    </div>

                    {(alert.txType === 'BUY' || alert.txType === 'SELL') && (
                      <div className="bg-muted/50 p-3 rounded-md border">
                        <span className="text-muted-foreground font-medium text-sm">
                          {alert.txType === 'BUY' ? '🟢 Bought:' : '🔴 Sold:'}
                        </span>
                        <p className="font-bold text-base mt-1">
                          {formatAmount(alert.value, alert.tokenAmount, alert.tokenSymbol)}
                        </p>
                      </div>
                    )}

                    {alert.txType !== 'BUY' && alert.txType !== 'SELL' && (
                      <div>
                        <span className="text-muted-foreground font-medium text-sm">Amount:</span>
                        <p className="font-semibold mt-0.5 text-sm">
                          {formatAmount(alert.value, alert.tokenAmount, alert.tokenSymbol)}
                        </p>
                      </div>
                    )}

                    <div className="text-sm text-muted-foreground">
                      <span className="font-medium">Time:</span> {new Date(alert.timestamp).toLocaleString()}
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full mt-3 text-sm"
                    asChild
                  >
                    <a
                      href={getExplorerUrl(alert.chain, alert.txHash)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm"
                    >
                      View on Explorer
                      <ExternalLink className="h-4 w-4 ml-2" />
                    </a>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
