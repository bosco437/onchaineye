
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

// GET /api/launches/notifications - Get launches needing contract update notification
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const now = new Date()
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000)
    
    // Find approved launches that:
    // 1. Were launched more than 5 minutes ago
    // 2. Don't have contract details yet
    // 3. Belong to the current user
    // 4. Haven't been notified yet (or notified more than 1 hour ago)
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)
    
    const launches = await prisma.tokenLaunch.findMany({
      where: {
        submittedBy: session.user.id,
        status: 'APPROVED',
        launchDate: {
          lt: fiveMinutesAgo
        },
        contractAddress: null,
        OR: [
          { notificationSent: false },
          { 
            notificationSent: true,
            notifiedAt: { lt: oneHourAgo }
          }
        ]
      },
      orderBy: {
        launchDate: 'desc'
      }
    })
    
    // Mark as notified
    if (launches.length > 0) {
      await prisma.tokenLaunch.updateMany({
        where: {
          id: { in: launches.map((l: any) => l.id) }
        },
        data: {
          notificationSent: true,
          notifiedAt: now
        }
      })
    }
    
    return NextResponse.json({ 
      notifications: launches.map((launch: any) => ({
        id: launch.id,
        projectName: launch.projectName,
        launchDate: launch.launchDate,
        chain: launch.chain
      }))
    })
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    )
  }
}
