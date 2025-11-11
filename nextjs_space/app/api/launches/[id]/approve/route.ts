
import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { notifyLaunchApproval } from '@/lib/telegram'

// PATCH /api/launches/[id]/approve - Admin approve or reject launch
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
      )
    }
    
    const body = await request.json()
    const { action, rejectedReason } = body // action: 'approve' or 'reject'
    
    if (!action || !['approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action. Must be "approve" or "reject"' },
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
    
    if (launch.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Launch has already been processed' },
        { status: 400 }
      )
    }
    
    const updateData: any = {
      status: action === 'approve' ? 'APPROVED' : 'REJECTED',
      approvedBy: session.user.id,
      approvedAt: new Date()
    }
    
    if (action === 'reject' && rejectedReason) {
      updateData.rejectedReason = rejectedReason
    }
    
    const updatedLaunch = await prisma.tokenLaunch.update({
      where: { id: params.id },
      data: updateData,
      include: {
        user: {
          select: {
            telegramUsername: true
          }
        }
      }
    })
    
    // Send Telegram notification if launch was approved and user has Telegram username
    if (action === 'approve' && updatedLaunch.user?.telegramUsername) {
      try {
        await notifyLaunchApproval(
          updatedLaunch.user.telegramUsername,
          updatedLaunch.projectName,
          updatedLaunch.launchDate.toLocaleString()
        )
      } catch (error) {
        console.error('Failed to send Telegram notification:', error)
        // Don't fail the request if notification fails
      }
    }
    
    return NextResponse.json({ 
      success: true, 
      launch: updatedLaunch,
      message: `Launch ${action === 'approve' ? 'approved' : 'rejected'} successfully` 
    })
  } catch (error) {
    console.error('Error updating launch status:', error)
    return NextResponse.json(
      { error: 'Failed to update launch status' },
      { status: 500 }
    )
  }
}

// DELETE /api/launches/[id]/approve - Admin delete launch
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 403 }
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
    
    await prisma.tokenLaunch.delete({
      where: { id: params.id }
    })
    
    return NextResponse.json({ 
      success: true, 
      message: 'Launch deleted successfully' 
    })
  } catch (error) {
    console.error('Error deleting launch:', error)
    return NextResponse.json(
      { error: 'Failed to delete launch' },
      { status: 500 }
    )
  }
}
