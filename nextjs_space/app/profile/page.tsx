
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
import { User, Bell, Save, Loader2 } from 'lucide-react';
import { ProtectedRoute } from '@/components/protected-route';

interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  telegramUsername: string | null;
  role: string;
  createdAt: string;
}

function ProfilePage() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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
            <h1 className="text-3xl font-bold font-mono tracking-wider flex items-center gap-2">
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
            <CardTitle className="text-white flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              Telegram Notifications
            </CardTitle>
            <CardDescription>
              Connect your Telegram account to receive real-time notifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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

            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 space-y-3">
              <h4 className="text-white font-semibold flex items-center gap-2">
                <Bell className="h-4 w-4" />
                How to enable notifications:
              </h4>
              <ol className="text-sm text-slate-300 space-y-2 list-decimal list-inside">
                <li>Open Telegram and search for <code className="bg-slate-800 px-2 py-0.5 rounded">@Onchaineye_bot</code></li>
                <li>Start a conversation with the bot by clicking "Start"</li>
                <li>Enter your Telegram username above and save</li>
                <li>You'll receive notifications for:
                  <ul className="ml-6 mt-1 space-y-1 list-disc list-inside">
                    <li>Token launch submissions & approvals</li>
                    <li>Watchlist wallet transactions</li>
                    <li>Important account updates</li>
                  </ul>
                </li>
              </ol>
            </div>
          </CardContent>
        </Card>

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
