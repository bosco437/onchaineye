
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { sendTelegramMessage } from '@/lib/telegram'

const EXPECTED_WALLET = '0xeACb3D7b1782E6eBc25E048C6BAFbbDEf4972955'.toLowerCase()
const EXPECTED_AMOUNT_BNB = 0.02 // 0.02 BNB
const EXPECTED_AMOUNT_WEI = BigInt(Math.floor(EXPECTED_AMOUNT_BNB * 1e18))

export async function POST(req: NextRequest) {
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

    const { userId, action } = await req.json()

    if (!userId || !['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid request parameters' },
        { status: 400 }
      )
    }

    // Get user with pending payment
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        pendingPaymentHash: true,
        telegramUsername: true,
        telegramChatId: true,
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    if (!user.pendingPaymentHash) {
      return NextResponse.json(
        { error: 'No pending payment for this user' },
        { status: 400 }
      )
    }

    if (action === 'reject') {
      // Reject payment - clear pending hash
      await prisma.user.update({
        where: { id: userId },
        data: {
          pendingPaymentHash: null,
          paymentSubmittedAt: null
        }
      })

      // Send rejection notification
      if (user.telegramUsername) {
        await sendTelegramMessage({
          username: user.telegramUsername,
          message: `❌ <b>Payment Rejected</b>\n\nYour premium subscription payment was rejected by an admin. Please contact support if you believe this is an error.`,
          parseMode: 'HTML'
        })
      }

      return NextResponse.json({
        success: true,
        message: 'Payment rejected'
      })
    }

    // Verify payment on BNB Smart Chain
    const alchemyApiKey = process.env.ALCHEMY_API_KEY
    if (!alchemyApiKey) {
      return NextResponse.json(
        { error: 'Alchemy API key not configured' },
        { status: 500 }
      )
    }

    const rpcUrl = `https://bnb-mainnet.g.alchemy.com/v2/${alchemyApiKey}`
    
    // Get transaction receipt
    const receiptResponse = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'eth_getTransactionReceipt',
        params: [user.pendingPaymentHash]
      })
    })

    const receiptData = await receiptResponse.json()
    
    if (!receiptData.result || receiptData.result.status !== '0x1') {
      return NextResponse.json(
        { error: 'Transaction failed or not found' },
        { status: 400 }
      )
    }

    // Get transaction details
    const txResponse = await fetch(rpcUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'eth_getTransactionByHash',
        params: [user.pendingPaymentHash]
      })
    })

    const txData = await txResponse.json()
    const tx = txData.result

    if (!tx) {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 400 }
      )
    }

    // Verify recipient
    if (tx.to.toLowerCase() !== EXPECTED_WALLET) {
      return NextResponse.json(
        { error: `Payment sent to wrong address. Expected: ${EXPECTED_WALLET}` },
        { status: 400 }
      )
    }

    // Verify amount (with 1% tolerance)
    const receivedAmount = BigInt(tx.value)
    const minAmount = EXPECTED_AMOUNT_WEI * BigInt(99) / BigInt(100) // 99% of expected

    if (receivedAmount < minAmount) {
      return NextResponse.json(
        { error: `Insufficient payment amount. Expected: ${EXPECTED_AMOUNT_BNB} BNB` },
        { status: 400 }
      )
    }

    // Payment verified! Activate premium (30 days)
    const premiumExpiresAt = new Date()
    premiumExpiresAt.setDate(premiumExpiresAt.getDate() + 30)

    await prisma.user.update({
      where: { id: userId },
      data: {
        isPremium: true,
        premiumExpiresAt,
        pendingPaymentHash: null,
        paymentSubmittedAt: null
      }
    })

    // Send approval notification
    if (user.telegramUsername) {
      await sendTelegramMessage({
        username: user.telegramUsername,
        message: `✅ <b>Premium Activated!</b>\n\n🎉 Your payment has been verified and premium subscription is now active!\n\n<b>Valid until:</b> ${premiumExpiresAt.toLocaleDateString()}\n\nEnjoy full access to:\n• Wallet Tracker\n• Token Launch Calendar\n• Real-time Watchlist Alerts\n• Unlimited Scans`,
        parseMode: 'HTML'
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Premium subscription activated',
      premiumExpiresAt
    })
  } catch (error) {
    console.error('Payment approval error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export const dynamic = 'force-dynamic'
