
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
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
    
    // Verify payment transaction on BNB Smart Chain
    console.log('Verifying payment transaction:', paymentTxHash)
    const paymentVerified = await verifyPaymentTransaction(paymentTxHash)
    
    if (!paymentVerified) {
      console.log('Payment verification failed for transaction:', paymentTxHash)
      return NextResponse.json(
        { 
          error: 'Payment transaction could not be verified', 
          details: 'Please ensure you sent exactly 0.01 BNB to 0xeACb3D7b1782E6eBc25E048C6BAFbbDEf4972955 on BNB Smart Chain and the transaction is confirmed. Wait a few seconds and try again if transaction just completed.'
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

// Helper function to verify BNB Smart Chain payment transaction
async function verifyPaymentTransaction(txHash: string): Promise<boolean> {
  try {
    const alchemyApiKey = process.env.ALCHEMY_API_KEY
    
    if (!alchemyApiKey) {
      console.error('ALCHEMY_API_KEY not configured')
      return false
    }
    
    const expectedRecipient = '0xeACb3D7b1782E6eBc25E048C6BAFbbDEf4972955'.toLowerCase()
    const expectedAmount = BigInt('10000000000000000') // 0.01 BNB in wei
    
    // Use Alchemy API to get transaction receipt
    const url = `https://bnb-mainnet.g.alchemy.com/v2/${alchemyApiKey}`
    
    console.log('Fetching BNB Smart Chain transaction:', txHash)
    
    // Get transaction receipt
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'eth_getTransactionReceipt',
        params: [txHash]
      })
    })
    
    const data = await response.json()
    
    if (!data.result) {
      console.log('Transaction not found or not confirmed')
      return false
    }
    
    const receipt = data.result
    
    // Check if transaction was successful
    if (receipt.status !== '0x1') {
      console.log('Transaction failed')
      return false
    }
    
    // Get full transaction details to check value and recipient
    const txResponse = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 2,
        method: 'eth_getTransactionByHash',
        params: [txHash]
      })
    })
    
    const txData = await txResponse.json()
    
    if (!txData.result) {
      console.log('Transaction details not found')
      return false
    }
    
    const tx = txData.result
    
    // Verify recipient
    if (tx.to?.toLowerCase() !== expectedRecipient) {
      console.log(`Wrong recipient: expected ${expectedRecipient}, got ${tx.to?.toLowerCase()}`)
      return false
    }
    
    // Verify amount (convert hex to BigInt)
    const receivedAmount = BigInt(tx.value)
    
    console.log(`Payment verification: Expected ${expectedAmount} wei, received ${receivedAmount} wei`)
    
    // Allow small variance (within 1%)
    const minAmount = (expectedAmount * BigInt(99)) / BigInt(100)
    
    const isValid = receivedAmount >= minAmount
    console.log('Payment valid:', isValid)
    
    return isValid
  } catch (error) {
    console.error('Error verifying payment:', error)
    return false
  }
}
