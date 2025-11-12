
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { paymentHash } = await req.json()

    if (!paymentHash || !paymentHash.startsWith('0x') || paymentHash.length !== 66) {
      return NextResponse.json(
        { error: 'Invalid BNB transaction hash format' },
        { status: 400 }
      )
    }

    // Get user
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Check if user already has premium
    if (user.isPremium) {
      return NextResponse.json(
        { error: 'You already have an active premium subscription' },
        { status: 400 }
      )
    }

    // Check if user already has a pending payment
    if (user.pendingPaymentHash) {
      return NextResponse.json(
        { error: 'You already have a payment pending approval' },
        { status: 400 }
      )
    }

    // Check if this transaction hash has already been used
    const existingPayment = await prisma.user.findFirst({
      where: {
        OR: [
          { pendingPaymentHash: paymentHash },
          // Could also check payment history if we store it
        ]
      }
    })

    if (existingPayment) {
      return NextResponse.json(
        { error: 'This transaction hash has already been submitted' },
        { status: 400 }
      )
    }

    // Update user with pending payment
    await prisma.user.update({
      where: { id: user.id },
      data: {
        pendingPaymentHash: paymentHash,
        paymentSubmittedAt: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Payment submitted successfully. Awaiting admin approval.'
    })
  } catch (error) {
    console.error('Payment submission error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export const dynamic = 'force-dynamic'
