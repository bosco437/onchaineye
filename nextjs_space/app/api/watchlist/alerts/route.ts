
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET - Get all alerts for the user
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const unreadOnly = searchParams.get('unreadOnly') === 'true';
    const limit = parseInt(searchParams.get('limit') || '50');

    const whereClause: any = {
      watchlist: {
        userId: session.user.id,
      },
    };

    if (unreadOnly) {
      whereClause.isRead = false;
    }

    const alerts = await prisma.transactionAlert.findMany({
      where: whereClause,
      include: {
        watchlist: {
          select: {
            address: true,
            chain: true,
            name: true,
            type: true,
          },
        },
      },
      orderBy: {
        timestamp: 'desc',
      },
      take: limit,
    });

    return NextResponse.json(alerts);
  } catch (error: any) {
    console.error('Error fetching alerts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch alerts' },
      { status: 500 }
    );
  }
}

// PATCH - Mark alerts as read
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { alertIds } = body;

    if (!alertIds || !Array.isArray(alertIds)) {
      return NextResponse.json(
        { error: 'alertIds array is required' },
        { status: 400 }
      );
    }

    // Verify ownership before marking as read
    const alerts = await prisma.transactionAlert.findMany({
      where: {
        id: { in: alertIds },
      },
      include: {
        watchlist: {
          select: {
            userId: true,
          },
        },
      },
    });

    // Check if all alerts belong to the user
    const unauthorized = alerts.some((alert: any) => alert.watchlist.userId !== session.user.id);
    
    if (unauthorized) {
      return NextResponse.json(
        { error: 'Unauthorized to mark these alerts as read' },
        { status: 403 }
      );
    }

    await prisma.transactionAlert.updateMany({
      where: {
        id: { in: alertIds },
      },
      data: {
        isRead: true,
      },
    });

    return NextResponse.json({ message: 'Alerts marked as read' });
  } catch (error: any) {
    console.error('Error marking alerts as read:', error);
    return NextResponse.json(
      { error: 'Failed to mark alerts as read' },
      { status: 500 }
    );
  }
}

// DELETE - Clear all read alerts
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's watchlist IDs
    const watchlistItems = await prisma.watchlist.findMany({
      where: {
        userId: session.user.id,
      },
      select: {
        id: true,
      },
    });

    const watchlistIds = watchlistItems.map((item: any) => item.id);

    // Delete all read alerts
    await prisma.transactionAlert.deleteMany({
      where: {
        watchlistId: { in: watchlistIds },
        isRead: true,
      },
    });

    return NextResponse.json({ message: 'Read alerts cleared' });
  } catch (error: any) {
    console.error('Error clearing alerts:', error);
    return NextResponse.json(
      { error: 'Failed to clear alerts' },
      { status: 500 }
    );
  }
}
