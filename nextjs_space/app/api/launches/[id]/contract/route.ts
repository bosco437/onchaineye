
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'

// PATCH /api/launches/[id]/contract - Update contract details after launch
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const body = await request.json()
    const { contractAddress, ticker } = body
    
    if (!contractAddress || !ticker) {
      return NextResponse.json(
        { error: 'Contract address and ticker are required' },
        { status: 400 }
      )
    }
    
    const launch = await prisma.tokenLaunch.findUnique({
      where: { id: params.id }
    })
    
    if (!launch) {
      return NextResponse.json(
        { error: 'Launch not found' },
        { status: 404 }
      )
    }
    
    // Only the submitter can update contract details
    if (launch.submittedBy !== session.user.id) {
      return NextResponse.json(
        { error: 'Unauthorized. Only the submitter can update contract details.' },
        { status: 403 }
      )
    }
    
    // Check if launch has already happened (at least 5 minutes ago)
    const now = new Date()
    const fiveMinutesAfterLaunch = new Date(launch.launchDate.getTime() + 5 * 60 * 1000)
    
    if (now < fiveMinutesAfterLaunch) {
      return NextResponse.json(
        { error: 'Contract details can only be updated 5 minutes after launch time' },
        { status: 400 }
      )
    }
    
    const updatedLaunch = await prisma.tokenLaunch.update({
      where: { id: params.id },
      data: {
        contractAddress,
        ticker,
        contractUpdatedAt: new Date()
      }
    })
    
    return NextResponse.json({ 
      success: true, 
      launch: updatedLaunch,
      message: 'Contract details updated successfully' 
    })
  } catch (error) {
    console.error('Error updating contract details:', error)
    return NextResponse.json(
      { error: 'Failed to update contract details' },
      { status: 500 }
    )
  }
}
