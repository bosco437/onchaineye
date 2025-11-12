
import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if user is admin
    const adminUser = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!adminUser || adminUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    // Get all users with pending payments
    const pendingPayments = await prisma.user.findMany({
      where: {
        pendingPaymentHash: {
          not: null
        }
      },
      select: {
        id: true,
        email: true,
        name: true,
        pendingPaymentHash: true,
        paymentSubmittedAt: true,
        createdAt: true,
      },
      orderBy: {
        paymentSubmittedAt: 'desc'
      }
    })

    return NextResponse.json({ payments: pendingPayments })
  } catch (error) {
    console.error('Error fetching pending payments:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export const dynamic = 'force-dynamic'
