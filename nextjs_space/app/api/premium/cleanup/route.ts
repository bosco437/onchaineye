
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

/**
 * Cleanup endpoint to remove watchlist items for users whose trial has expired
 * This runs automatically as part of the watchlist check system
 */
export async function POST() {
  try {
    const now = new Date()

    // Find users whose trial has expired and don't have premium
    const expiredTrialUsers = await prisma.user.findMany({
      where: {
        isPremium: false,
        trialEndsAt: {
          lt: now
        }
      },
      select: {
        id: true,
        email: true,
      }
    })

    if (expiredTrialUsers.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No cleanup needed',
        usersProcessed: 0,
        watchlistItemsRemoved: 0
      })
    }

    // Delete all watchlist items for these users
    const deleteResult = await prisma.watchlist.deleteMany({
      where: {
        userId: {
          in: expiredTrialUsers.map(u => u.id)
        }
      }
    })

    console.log(`[Premium Cleanup] Removed ${deleteResult.count} watchlist items from ${expiredTrialUsers.length} expired trial users`)

    return NextResponse.json({
      success: true,
      message: 'Cleanup completed',
      usersProcessed: expiredTrialUsers.length,
      watchlistItemsRemoved: deleteResult.count
    })
  } catch (error) {
    console.error('Premium cleanup error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export const dynamic = 'force-dynamic'
