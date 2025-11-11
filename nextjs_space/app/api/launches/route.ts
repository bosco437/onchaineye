
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { Connection, PublicKey } from '@solana/web3.js'
import { notifyLaunchSubmission } from '@/lib/telegram'
import { uploadFile } from '@/lib/s3'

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
    
    // Parse FormData for file upload
    const formData = await request.formData()
    const projectName = formData.get('projectName') as string
    const twitterUrl = formData.get('twitterUrl') as string
    const telegramUrl = formData.get('telegramUrl') as string
    const chain = formData.get('chain') as string
    const launchDate = formData.get('launchDate') as string
    const paymentTxHash = formData.get('paymentTxHash') as string
    const logoFile = formData.get('logo') as File | null
    
    // Validate required fields
    if (!projectName || !twitterUrl || !telegramUrl || !chain || !launchDate || !paymentTxHash) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }
    
    // Verify payment transaction on Solana
    console.log('Verifying payment transaction:', paymentTxHash)
    const paymentVerified = await verifyPaymentTransaction(paymentTxHash)
    
    if (!paymentVerified) {
      console.log('Payment verification failed for transaction:', paymentTxHash)
      return NextResponse.json(
        { 
          error: 'Payment transaction could not be verified', 
          details: 'Please ensure you sent exactly 0.2 SOL to 9phCwKW1pf7K2TkccXPrN1uBp3pFjjprw3Fpqh34s63t and the transaction is confirmed on Solana blockchain. Wait a few seconds and try again if transaction just completed.'
        },
        { status: 400 }
      )
    }
    
    console.log('Payment verified successfully for:', paymentTxHash)
    
    // Upload logo if provided
    let logoImagePath: string | null = null
    if (logoFile && logoFile.size > 0) {
      try {
        console.log('Uploading logo file:', logoFile.name, 'size:', logoFile.size)
        const buffer = Buffer.from(await logoFile.arrayBuffer())
        logoImagePath = await uploadFile(buffer, logoFile.name)
        console.log('Logo uploaded successfully to:', logoImagePath)
      } catch (uploadError) {
        console.error('Failed to upload logo:', uploadError)
        // Continue without logo if upload fails
      }
    }
    
    // Create launch submission
    const launch = await prisma.tokenLaunch.create({
      data: {
        submittedBy: session.user.id,
        projectName,
        twitterUrl,
        telegramUrl,
        chain: chain as any,
        launchDate: new Date(launchDate),
        paymentTxHash,
        paymentVerified: true,
        status: 'PENDING',
        logoImage: logoImagePath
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
    
    console.log('Connecting to Solana RPC...')
    const connection = new Connection(rpcUrl, 'confirmed')
    const expectedRecipient = '9phCwKW1pf7K2TkccXPrN1uBp3pFjjprw3Fpqh34s63t'
    const expectedAmount = 0.2 * 1e9 // 0.2 SOL in lamports
    
    // Get transaction details
    console.log('Fetching transaction:', txHash)
    const tx = await connection.getTransaction(txHash, {
      maxSupportedTransactionVersion: 0
    })
    
    if (!tx || !tx.meta) {
      console.log('Transaction not found or no metadata')
      return false
    }
    
    // Check if transaction was successful
    if (tx.meta.err) {
      console.log('Transaction failed with error:', tx.meta.err)
      return false
    }
    
    // Find the recipient in the transaction accounts
    const recipientPubkey = new PublicKey(expectedRecipient)
    const recipientIndex = tx.transaction.message.staticAccountKeys.findIndex(
      (key) => key.equals(recipientPubkey)
    )
    
    if (recipientIndex === -1) {
      console.log('Expected recipient not found in transaction')
      return false
    }
    
    // Check balance change for recipient
    const preBalance = tx.meta.preBalances[recipientIndex]
    const postBalance = tx.meta.postBalances[recipientIndex]
    const received = postBalance - preBalance
    
    console.log(`Payment verification: Expected ${expectedAmount} lamports, received ${received} lamports`)
    
    // Allow small variance for fees (within 1%)
    const minAmount = expectedAmount * 0.99
    
    const isValid = received >= minAmount
    console.log('Payment valid:', isValid)
    
    return isValid
  } catch (error) {
    console.error('Error verifying payment:', error)
    return false
  }
}
