
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    // Check admin authentication
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 403 }
      );
    }

    // Trigger the watchlist check
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const checkResponse = await fetch(`${baseUrl}/api/watchlist/check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!checkResponse.ok) {
      const errorData = await checkResponse.json();
      return NextResponse.json(
        { error: 'Failed to trigger watchlist check', details: errorData },
        { status: 500 }
      );
    }

    const result = await checkResponse.json();
    
    return NextResponse.json({
      success: true,
      message: 'Watchlist check triggered successfully',
      data: result,
      triggeredBy: session.user.email,
      triggeredAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Error triggering watchlist:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
