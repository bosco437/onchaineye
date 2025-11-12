
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { ChainId } from '@/lib/ethereum';

// Map blockchain chain IDs to Prisma Chain enum
function mapChainIdToEnum(chainId: ChainId): string {
  const mapping: Record<ChainId, string> = {
    ethereum: 'ETHEREUM',
    base: 'BASE',
    arbitrum: 'ARBITRUM',
    bnb: 'BSC',
    optimism: 'ETHEREUM', // Using ETHEREUM as fallback for unsupported chains
    polygon: 'ETHEREUM',  // Using ETHEREUM as fallback for unsupported chains
    solana: 'SOLANA',
  };
  return mapping[chainId] || 'ETHEREUM';
}

// GET - List all watchlist items for the user
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type'); // Optional filter by type

    const whereClause: any = {
      userId: session.user.id,
    };

    if (type && (type === 'WALLET' || type === 'TOKEN')) {
      whereClause.type = type;
    }

    const watchlist = await prisma.watchlist.findMany({
      where: whereClause,
      orderBy: {
        addedAt: 'desc',
      },
      include: {
        _count: {
          select: {
            alerts: {
              where: {
                isRead: false,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(watchlist);
  } catch (error: any) {
    console.error('Error fetching watchlist:', error);
    return NextResponse.json(
      { error: 'Failed to fetch watchlist' },
      { status: 500 }
    );
  }
}

// POST - Add a new item to watchlist
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { address, chain, type, name, symbol } = body;

    if (!address || !chain || !type) {
      return NextResponse.json(
        { error: 'Missing required fields: address, chain, type' },
        { status: 400 }
      );
    }

    if (type !== 'WALLET' && type !== 'TOKEN') {
      return NextResponse.json(
        { error: 'Type must be either WALLET or TOKEN' },
        { status: 400 }
      );
    }

    // Preserve case for Solana addresses (case-sensitive), lowercase for EVM addresses
    const normalizedAddress = chain === 'solana' ? address : address.toLowerCase();

    // Check if already in watchlist
    const existing = await prisma.watchlist.findUnique({
      where: {
        userId_address_chain: {
          userId: session.user.id,
          address: normalizedAddress,
          chain: mapChainIdToEnum(chain) as any,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'This address is already in your watchlist' },
        { status: 409 }
      );
    }

    // Add to watchlist
    const watchlistItem = await prisma.watchlist.create({
      data: {
        userId: session.user.id,
        address: normalizedAddress,
        chain: mapChainIdToEnum(chain) as any,
        type: type as any,
        name: name || null,
        symbol: symbol || null,
        alertsEnabled: true,
      },
    });

    return NextResponse.json(watchlistItem, { status: 201 });
  } catch (error: any) {
    console.error('Error adding to watchlist:', error);
    return NextResponse.json(
      { error: 'Failed to add to watchlist' },
      { status: 500 }
    );
  }
}

// DELETE - Remove an item from watchlist
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Watchlist item ID is required' },
        { status: 400 }
      );
    }

    // Verify ownership before deleting
    const watchlistItem = await prisma.watchlist.findUnique({
      where: { id },
    });

    if (!watchlistItem) {
      return NextResponse.json(
        { error: 'Watchlist item not found' },
        { status: 404 }
      );
    }

    if (watchlistItem.userId !== session.user.id) {
      return NextResponse.json(
        { error: 'Unauthorized to delete this item' },
        { status: 403 }
      );
    }

    await prisma.watchlist.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Removed from watchlist' });
  } catch (error: any) {
    console.error('Error removing from watchlist:', error);
    return NextResponse.json(
      { error: 'Failed to remove from watchlist' },
      { status: 500 }
    );
  }
}
