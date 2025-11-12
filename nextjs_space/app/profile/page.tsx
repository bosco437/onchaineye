
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { User, Bell, Save, Loader2, CheckCircle, AlertCircle, ExternalLink, RefreshCw, Shield } from 'lucide-react';
import { ProtectedRoute } from '@/components/protected-route';

interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  telegramUsername: string | null;
  telegramConnected: boolean;
  role: string;
  createdAt: string;
}

function ProfilePage() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [triggeringWatchlist, setTriggeringWatchlist] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    telegramUsername: '',
  });

  useEffect(() => {
    if (status === 'loading') return;
    if (status === 'unauthenticated') {
      router.push('/auth/login');
      return;
    }

    fetchProfile();
  }, [status]);

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/profile');
      
      if (!response.ok) {
        throw new Error('Failed to fetch profile');
      }

      const data = await response.json();
      setProfile(data);
      setFormData({
        name: data.name || '',
        telegramUsername: data.telegramUsername || '',
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update profile');
      }

      const updatedProfile = await response.json();
      setProfile(updatedProfile);
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleTriggerWatchlist = async () => {
    setTriggeringWatchlist(true);

    try {
      const response = await fetch('/api/admin/trigger-watchlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to trigger watchlist check');
      }

      const result = await response.json();
      toast.success(`Watchlist check completed! Checked ${result.data?.checked || 0} wallets and created ${result.data?.alertsCreated || 0} new alerts.`);
    } catch (error) {
      console.error('Error triggering watchlist:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to trigger watchlist check');
    } finally {
      setTriggeringWatchlist(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-terminal-black text-terminal-green py-8 px-4 pb-24">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between border-2 border-terminal-green-dark p-6 bg-black/50 shadow-terminal-glow-sm">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold font-mono tracking-wider flex items-center gap-2 break-words">
              <User className="h-8 w-8 text-terminal-green animate-pulse" />
              {'>'} USER PROFILE
            </h1>
            <p className="text-terminal-green-dark mt-1 font-mono text-sm">
              Account settings and notification configuration
            </p>
          </div>
          {profile?.role === 'ADMIN' && (
            <Badge variant="default" className="px-3 py-1 bg-terminal-green text-black font-mono font-bold">
              ADMIN
            </Badge>
          )}
        </div>

        {/* Account Information */}
        <Card className="border-2 border-terminal-green-dark bg-black/50 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-terminal-green font-mono flex items-center gap-2">
              <User className="h-5 w-5 text-terminal-green" />
              {'>'} ACCOUNT_INFO
            </CardTitle>
            <CardDescription className="text-terminal-green-dark font-mono text-xs">
              User credentials
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="email" className="text-slate-300">Email</Label>
              <Input
                id="email"
                type="email"
                value={profile?.email || ''}
                disabled
                className="mt-1 bg-slate-900/50 border-slate-600 text-slate-400"
              />
            </div>

            <div>
              <Label htmlFor="name" className="text-slate-300">Name</Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Your name"
                className="mt-1 bg-slate-900/50 border-slate-600 text-white"
              />
            </div>

            <div className="text-sm text-slate-400">
              <span className="font-medium">Account created:</span>{' '}
              {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'N/A'}
            </div>
          </CardContent>
        </Card>

        {/* Telegram Notifications */}
        <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white flex items-center gap-2">
                  <Bell className="h-5 w-5 text-primary" />
                  Telegram Notifications
                </CardTitle>
                <CardDescription>
                  Connect your Telegram account to receive real-time notifications
                </CardDescription>
              </div>
              {profile?.telegramUsername && (
                <Badge 
                  variant={profile.telegramConnected ? "default" : "secondary"} 
                  className={`flex items-center gap-1 ${profile.telegramConnected ? "bg-green-600" : "bg-yellow-600"}`}
                >
                  {profile.telegramConnected ? (
                    <>
                      <CheckCircle className="h-3 w-3" />
                      Connected
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-3 w-3" />
                      Setup Required
                    </>
                  )}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Connection Status Alert */}
            {profile?.telegramUsername && !profile.telegramConnected && (
              <div className="bg-yellow-900/30 border border-yellow-500/50 rounded-lg p-4">
                <div className="flex gap-2">
                  <AlertCircle className="h-5 w-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <p className="text-white font-semibold">Action Required</p>
                    <p className="text-sm text-slate-300">
                      You've saved your Telegram username, but you need to start a conversation with the bot to activate notifications.
                    </p>
                    <Button
                      onClick={() => window.open('https://t.me/Onchaineye_bot?start=connect', '_blank')}
                      className="mt-2 bg-blue-600 hover:bg-blue-700"
                      size="sm"
                    >
                      Open @Onchaineye_bot
                      <ExternalLink className="h-3 w-3 ml-1" />
                    </Button>
                    <p className="text-xs text-slate-400 mt-1">
                      Click the button above, then send <code className="bg-slate-800 px-1 py-0.5 rounded">/start</code> to the bot
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Success Alert */}
            {profile?.telegramConnected && (
              <div className="bg-green-900/30 border border-green-500/50 rounded-lg p-4">
                <div className="flex gap-2">
                  <CheckCircle className="h-5 w-5 text-green-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-white font-semibold">Telegram Connected!</p>
                    <p className="text-sm text-slate-300 mt-1">
                      You'll receive real-time alerts for wallet transactions, token launches, and account updates.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div>
              <Label htmlFor="telegram" className="text-slate-300">
                Telegram Username
              </Label>
              <Input
                id="telegram"
                type="text"
                value={formData.telegramUsername}
                onChange={(e) => setFormData({ ...formData, telegramUsername: e.target.value })}
                placeholder="@username or username"
                className="mt-1 bg-slate-900/50 border-slate-600 text-white"
              />
              <p className="text-sm text-slate-400 mt-2">
                Enter your Telegram username (with or without @)
              </p>
            </div>

            {/* Setup Instructions */}
            {(!profile?.telegramUsername || !profile?.telegramConnected) && (
              <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 space-y-3">
                <h4 className="text-white font-semibold flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  How to enable notifications:
                </h4>
                <ol className="text-sm text-slate-300 space-y-2 list-decimal list-inside">
                  <li>Enter your Telegram username above and click "Save Changes"</li>
                  <li>Open <a href="https://t.me/Onchaineye_bot" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline inline-flex items-center gap-1">@Onchaineye_bot<ExternalLink className="h-3 w-3" /></a> on Telegram</li>
                  <li>Send the <code className="bg-slate-800 px-2 py-0.5 rounded">/start</code> command to activate</li>
                  <li>Refresh this page to see the "Connected" status</li>
                </ol>
                <div className="mt-3 pt-3 border-t border-blue-500/30">
                  <p className="text-xs text-slate-400">You'll receive notifications for:</p>
                  <ul className="text-xs text-slate-300 mt-1 space-y-1 list-disc list-inside ml-2">
                    <li>Token launch submissions & approvals</li>
                    <li>Watchlist wallet transactions (buy/sell alerts)</li>
                    <li>Important account updates</li>
                  </ul>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Admin Controls */}
        {profile?.role === 'ADMIN' && (
          <Card className="border-2 border-terminal-green bg-black/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-terminal-green font-mono flex items-center gap-2">
                <Shield className="h-5 w-5 text-terminal-green" />
                {'>'} ADMIN_CONTROLS
              </CardTitle>
              <CardDescription className="text-terminal-green-dark font-mono text-xs">
                Administrative tools and system management
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-terminal-green/10 border border-terminal-green-dark rounded-lg p-4">
                <h4 className="text-terminal-green font-mono font-semibold mb-2 flex items-center gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Watchlist Alert System
                </h4>
                <p className="text-terminal-green-dark text-sm font-mono mb-4">
                  Manually trigger a full watchlist check for all monitored wallets across all chains. 
                  This will scan for recent transactions and create alerts if new activity is detected.
                </p>
                <Button
                  onClick={handleTriggerWatchlist}
                  disabled={triggeringWatchlist}
                  className="w-full h-12 bg-terminal-white text-black hover:bg-terminal-white-light border-2 border-terminal-white shadow-terminal-glow font-mono font-bold"
                >
                  {triggeringWatchlist ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      SCANNING WATCHLIST...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2" />
                      TRIGGER WATCHLIST CHECK
                    </>
                  )}
                </Button>
                <p className="text-xs text-terminal-green-dark font-mono mt-2">
                  Last check: Automatic background job runs every 5 minutes
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Save Button */}
        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            disabled={saving}
            className="px-6"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function ProtectedProfilePage() {
  return (
    <ProtectedRoute>
      <ProfilePage />
    </ProtectedRoute>
  );
}
