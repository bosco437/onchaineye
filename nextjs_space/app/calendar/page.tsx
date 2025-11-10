'use client';

import Link from 'next/link'
import { ProtectedRoute } from '@/components/protected-route'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, ArrowLeft } from 'lucide-react'

function CalendarPageContent() {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-8">
      <div className="space-y-8">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
          </Button>
        </div>

        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="p-4 rounded-full bg-gradient-to-r from-orange-500 to-red-500">
              <Calendar className="h-12 w-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold">Launch Calendar</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Stay updated with upcoming token launches, ICOs, and project milestones.
          </p>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Coming Soon</CardTitle>
            <CardDescription>
              The Launch Calendar feature is currently under development.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-muted-foreground">
                This feature will provide:
              </p>
              <ul className="list-disc list-inside space-y-2 text-sm">
                <li>Upcoming token launch tracking</li>
                <li>ICO and IDO calendar</li>
                <li>Project milestone alerts</li>
                <li>Multi-chain launch support</li>
                <li>Community submissions</li>
                <li>Admin verification system</li>
                <li>Launch notifications</li>
                <li>Calendar and table views</li>
              </ul>
              <div className="pt-4">
                <Button asChild>
                  <Link href="/auth/register">
                    Get Notified When Available
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}


export default function CalendarPage() {
  return (
    <ProtectedRoute>
      <CalendarPageContent />
    </ProtectedRoute>
  );
}
