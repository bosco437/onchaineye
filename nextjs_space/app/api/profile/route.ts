
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        email: true,
        name: true,
        telegramUsername: true,
        telegramChatId: true,
        role: true,
        createdAt: true,
        isPremium: true,
        trialEndsAt: true,
        premiumExpiresAt: true,
        pendingPaymentHash: true,
        paymentSubmittedAt: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ...user,
      telegramConnected: !!user.telegramChatId, // Boolean flag for connection status
      telegramChatId: undefined, // Don't expose the actual chat ID
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { telegramUsername, name } = body;

    // Validate telegram username format (optional)
    if (telegramUsername && !/^[a-zA-Z0-9_]{5,32}$/.test(telegramUsername.replace('@', ''))) {
      return NextResponse.json(
        { error: 'Invalid Telegram username format. Username should be 5-32 characters long and contain only letters, numbers, and underscores.' },
        { status: 400 }
      );
    }

    // Remove @ if present
    const cleanTelegramUsername = telegramUsername 
      ? telegramUsername.replace('@', '') 
      : null;

    const updatedUser = await prisma.user.update({
      where: { email: session.user.email },
      data: {
        name: name !== undefined ? name : undefined,
        telegramUsername: cleanTelegramUsername !== undefined ? cleanTelegramUsername : undefined,
      },
      select: {
        id: true,
        email: true,
        name: true,
        telegramUsername: true,
        telegramChatId: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      ...updatedUser,
      telegramConnected: !!updatedUser.telegramChatId, // Boolean flag for connection status
      telegramChatId: undefined, // Don't expose the actual chat ID
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}
