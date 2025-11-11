
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { Connection, PublicKey } from '@solana/web3.js'
import { notifyLaunchSubmission } from '@/lib/telegram'

// GET /api/launches - Get all launches with filters
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status') // 'upcoming' or 'launched' or 'pending'
    const mySubmissions = searchParams.get('mySubmissions') === 'true'
    
    const session = await getServerSession(authOptions)
    
    const now = new Date()
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000)
    
    let whereClause: any = {
      status: 'APPROVED' // Only show approved launches to public
    }
    
    // If user wants to see their own submissions, show all statuses
    if (mySubmissions && session?.user?.id) {
      whereClause = {
        submittedBy: session.user.id
      }
    }
    
    // Filter by status
    if (status === 'upcoming') {
      whereClause.launchDate = { gte: now }
    } else if (status === 'launched') {
      whereClause.launchDate = { lt: now }
    } else if (status === 'pending' && session?.user?.role === 'ADMIN') {
      // Admin can see pending submissions
      whereClause.status = 'PENDING'
      delete whereClause.launchDate
    }
    
    const launches = await prisma.tokenLaunch.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        launchDate: 'asc'
      }
    })
    
    return NextResponse.json({ launches })
  } catch (error) {
    console.error('Error fetching launches:', error)
    return NextResponse.json(
      { error: 'Failed to fetch launches' },
      { status: 500 }
    )
  }
}

// POST /api/launches - Create new launch submission
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const body = await request.json()
    const {
      projectName,
      twitterUrl,
      telegramUrl,
      chain,
      launchDate,
      paymentTxHash
    } = body
    
    // Validate required fields
    if (!projectName || !twitterUrl || !telegramUrl || !chain || !launchDate || !paymentTxHash) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    // Verify payment transaction on Solana
    const paymentVerified = await verifyPaymentTransaction(paymentTxHash)
    
    if (!paymentVerified) {
      return NextResponse.json(
        { error: 'Payment transaction could not be verified. Please ensure you sent 0.2 SOL to the correct address and the transaction is confirmed.' },
        { status: 400 }
      )
    }
    
    // Create launch submission
    const launch = await prisma.tokenLaunch.create({
      data: {
        submittedBy: session.user.id,
        projectName,
        twitterUrl,
        telegramUrl,
        chain,
        launchDate: new Date(launchDate),
        paymentTxHash,
        paymentVerified: true,
        status: 'PENDING'
      }
    })
    
    // Send Telegram notification if user has Telegram username
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { telegramUsername: true }
    })
    
    if (user?.telegramUsername) {
      try {
        await notifyLaunchSubmission(
          user.telegramUsername,
          projectName,
          new Date(launchDate).toLocaleString()
        )
      } catch (error) {
        console.error('Failed to send Telegram notification:', error)
        // Don't fail the request if notification fails
      }
    }
    
    return NextResponse.json({ 
      success: true, 
      launch,
      message: 'Launch submission successful! Pending admin approval.' 
    })
  } catch (error: any) {
    console.error('Error creating launch submission:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create launch submission' },
      { status: 500 }
    )
  }
}

// Helper function to verify Solana payment transaction
async function verifyPaymentTransaction(txHash: string): Promise<boolean> {
  try {
    const rpcUrl = process.env.HELIUS_API_KEY 
      ? `https://mainnet.helius-rpc.com/?api-key=${process.env.HELIUS_API_KEY}`
      : 'https://api.mainnet-beta.solana.com'
    
    const connection = new Connection(rpcUrl, 'confirmed')
    const expectedRecipient = '9phCwKW1pf7K2TkccXPrN1uBp3pFjjprw3Fpqh34s63t'
    const expectedAmount = 0.2 * 1e9 // 0.2 SOL in lamports
    
    // Get transaction details
    const tx = await connection.getTransaction(txHash, {
      maxSupportedTransactionVersion: 0
    })
    
    if (!tx || !tx.meta) {
      return false
    }
    
    // Check if transaction was successful
    if (tx.meta.err) {
      return false
    }
    
    // Find the recipient in the transaction accounts
    const recipientPubkey = new PublicKey(expectedRecipient)
    const recipientIndex = tx.transaction.message.staticAccountKeys.findIndex(
      (key) => key.equals(recipientPubkey)
    )
    
    if (recipientIndex === -1) {
      return false
    }
    
    // Check balance change for recipient
    const preBalance = tx.meta.preBalances[recipientIndex]
    const postBalance = tx.meta.postBalances[recipientIndex]
    const received = postBalance - preBalance
    
    // Allow small variance for fees (within 1%)
    const minAmount = expectedAmount * 0.99
    
    return received >= minAmount
  } catch (error) {
    console.error('Error verifying payment:', error)
    return false
  }
}
