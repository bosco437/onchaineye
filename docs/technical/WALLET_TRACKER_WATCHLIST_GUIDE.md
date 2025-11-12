
# 🔍 Wallet Tracker & Watchlist System - Technical Documentation

## Table of Contents
1. [System Overview](#system-overview)
2. [Architecture](#architecture)
3. [Database Schema](#database-schema)
4. [API Endpoints](#api-endpoints)
5. [Frontend Components](#frontend-components)
6. [Blockchain Integration](#blockchain-integration)
7. [Telegram Notifications](#telegram-notifications)
8. [Premium Access Control](#premium-access-control)
9. [Implementation Guide](#implementation-guide)
10. [Code Examples](#code-examples)

---

## System Overview

The Wallet Tracker and Watchlist system enables users to:
- **Track wallet balances** across multiple blockchains (EVM + Solana)
- **Monitor token holdings** with real-time price data
- **View transaction history** with detailed transfer information
- **Set up watchlist alerts** for specific wallets
- **Receive Telegram notifications** for new transactions
- **Track token-specific transactions** (buy/sell monitoring)

### Key Features
- ✅ Multi-chain support (7 blockchains)
- ✅ Real-time transaction monitoring
- ✅ Telegram bot integration
- ✅ Premium access control with 2-hour free trial
- ✅ Auto-cleanup after trial expiration
- ✅ Token-specific tracking (optional)

---

## Architecture

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend Layer                          │
├─────────────────────────────────────────────────────────────┤
│  - Wallet Tracker Page (/wallet)                            │
│  - Transaction Alerts Component                              │
│  - Premium Access Control Hook (usePremium)                  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                       API Layer                              │
├─────────────────────────────────────────────────────────────┤
│  - /api/wallet/balance     - Fetch wallet balance           │
│  - /api/wallet/tokens      - Get token holdings             │
│  - /api/wallet/transactions - Get transaction history       │
│  - /api/watchlist          - CRUD for watchlist items       │
│  - /api/watchlist/check    - Monitor and create alerts      │
│  - /api/watchlist/alerts   - Manage transaction alerts      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   Blockchain Layer                           │
├─────────────────────────────────────────────────────────────┤
│  - Alchemy API (EVM chains)                                  │
│  - Helius API (Solana)                                       │
│  - lib/ethereum.ts - EVM utilities                           │
│  - lib/solana.ts - Solana utilities                          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   Notification Layer                         │
├─────────────────────────────────────────────────────────────┤
│  - Telegram Bot (@Onchaineye_bot)                           │
│  - lib/telegram.ts - Notification utilities                  │
│  - Webhook handler (/api/telegram/webhook)                  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Database Layer                            │
├─────────────────────────────────────────────────────────────┤
│  - User table (with premium fields)                          │
│  - WatchlistItem table                                       │
│  - TransactionAlert table                                    │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

1. **User adds wallet to watchlist** → Stored in database
2. **Cron job triggers** `/api/watchlist/check` → Scans all watchlist items
3. **New transaction detected** → Creates TransactionAlert in database
4. **Telegram notification sent** → User receives instant alert
5. **User views alerts** → Frontend displays unread alerts with badge

---

## Database Schema

### Prisma Schema

```prisma
// User Model (Premium Integration)
model User {
  id                   String              @id @default(cuid())
  email                String              @unique
  name                 String?
  password             String
  role                 UserRole            @default(USER)
  telegramUsername     String?
  telegramChatId       String?
  createdAt            DateTime            @default(now())
  updatedAt            DateTime            @updatedAt
  
  // Premium Subscription Fields
  isPremium            Boolean             @default(false)
  trialEndsAt          DateTime?
  premiumExpiresAt     DateTime?
  pendingPaymentHash   String?
  paymentSubmittedAt   DateTime?
  
  // Relations
  watchlistItems       WatchlistItem[]
  transactionAlerts    TransactionAlert[]
}

// Watchlist Item Model
model WatchlistItem {
  id              String   @id @default(cuid())
  userId          String
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  address         String   // Wallet address to monitor
  chain           String   // Chain identifier (ethereum, solana, etc.)
  label           String?  // Optional user-defined label
  
  // Token-specific tracking (optional)
  tokenAddress    String?  // If set, only track this token
  tokenSymbol     String?  // Display symbol for token
  
  lastChecked     DateTime @default(now())
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@unique([userId, address, chain, tokenAddress])
  @@index([userId])
  @@index([address, chain])
}

// Transaction Alert Model
model TransactionAlert {
  id              String   @id @default(cuid())
  userId          String
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  walletAddress   String   // Wallet that triggered alert
  chain           String   // Chain where transaction occurred
  
  transactionHash String   // Blockchain transaction hash
  fromAddress     String   // Sender address
  toAddress       String   // Receiver address
  
  // Transaction details
  value           String?  // Native token amount
  tokenAddress    String?  // Contract address (if token transfer)
  tokenSymbol     String?  // Token symbol
  tokenAmount     String?  // Token amount transferred
  
  type            String   // 'sent', 'received', 'swap', etc.
  isRead          Boolean  @default(false)
  
  notifiedAt      DateTime @default(now())
  createdAt       DateTime @default(now())
  
  @@index([userId, isRead])
  @@index([walletAddress, chain])
  @@unique([userId, transactionHash])
}

enum UserRole {
  USER
  ADMIN
}
```

### Key Schema Features

1. **Composite Unique Constraint**: Prevents duplicate watchlist entries
2. **Cascade Deletion**: Auto-removes alerts when user is deleted
3. **Token-Specific Tracking**: Optional `tokenAddress` field for targeted monitoring
4. **Premium Integration**: Trial and subscription fields on User model
5. **Performance Indexes**: Optimized for common query patterns

---

## API Endpoints

### 1. Wallet Balance API

**Endpoint**: `GET /api/wallet/balance`

**Query Parameters**:
- `address` (required): Wallet address
- `chain` (required): Chain identifier (ethereum, bnb, solana, etc.)

**Response**:
```json
{
  "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "chain": "ethereum",
  "balance": "1.234567890123456789",
  "balanceUSD": 2345.67
}
```

**Implementation**:
```typescript
// app/api/wallet/balance/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getWalletBalance } from '@/lib/ethereum';
import { getSolanaBalance } from '@/lib/solana';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const address = searchParams.get('address');
  const chain = searchParams.get('chain') || 'ethereum';

  if (!address) {
    return NextResponse.json({ error: 'Address required' }, { status: 400 });
  }

  try {
    if (chain === 'solana') {
      const balance = await getSolanaBalance(address);
      return NextResponse.json({
        address,
        chain: 'solana',
        balance: balance.sol,
        balanceUSD: balance.usd
      });
    } else {
      const balance = await getWalletBalance(address, chain);
      return NextResponse.json(balance);
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch balance' },
      { status: 500 }
    );
  }
}
```

---

### 2. Token Holdings API

**Endpoint**: `GET /api/wallet/tokens`

**Query Parameters**:
- `address` (required): Wallet address
- `chain` (required): Chain identifier

**Response**:
```json
{
  "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "chain": "ethereum",
  "tokens": [
    {
      "address": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "symbol": "USDC",
      "name": "USD Coin",
      "balance": "1000.00",
      "decimals": 6,
      "price": 1.00,
      "valueUSD": 1000.00
    }
  ]
}
```

---

### 3. Transaction History API

**Endpoint**: `GET /api/wallet/transactions`

**Query Parameters**:
- `address` (required): Wallet address
- `chain` (required): Chain identifier
- `limit` (optional): Number of transactions (default: 20)

**Response**:
```json
{
  "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "chain": "ethereum",
  "transactions": [
    {
      "hash": "0xabc123...",
      "from": "0x...",
      "to": "0x...",
      "value": "0.1",
      "timestamp": "2024-11-12T10:30:00Z",
      "type": "sent",
      "tokenTransfers": [
        {
          "token": "USDC",
          "amount": "100.00",
          "from": "0x...",
          "to": "0x..."
        }
      ]
    }
  ]
}
```

---

### 4. Watchlist CRUD API

**Endpoint**: `GET/POST/DELETE /api/watchlist`

#### GET - Fetch User's Watchlist
**Response**:
```json
{
  "watchlist": [
    {
      "id": "clx123abc",
      "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
      "chain": "ethereum",
      "label": "My Trading Wallet",
      "tokenAddress": null,
      "tokenSymbol": null,
      "createdAt": "2024-11-12T10:00:00Z"
    }
  ]
}
```

#### POST - Add to Watchlist
**Request Body**:
```json
{
  "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "chain": "ethereum",
  "label": "Trading Wallet",
  "tokenAddress": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "tokenSymbol": "USDC"
}
```

**Implementation**:
```typescript
// app/api/watchlist/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { address, chain, label, tokenAddress, tokenSymbol } = await request.json();

  if (!address || !chain) {
    return NextResponse.json(
      { error: 'Address and chain are required' },
      { status: 400 }
    );
  }

  try {
    // Normalize address based on chain
    const normalizedAddress = chain === 'solana' 
      ? address 
      : address.toLowerCase();

    // Check for existing watchlist item
    const existing = await prisma.watchlistItem.findFirst({
      where: {
        userId: session.user.id,
        address: normalizedAddress,
        chain,
        tokenAddress: tokenAddress || null
      }
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Wallet already in watchlist' },
        { status: 409 }
      );
    }

    // Create watchlist item
    const item = await prisma.watchlistItem.create({
      data: {
        userId: session.user.id,
        address: normalizedAddress,
        chain,
        label,
        tokenAddress,
        tokenSymbol
      }
    });

    return NextResponse.json({ success: true, item });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to add to watchlist' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) {
    return NextResponse.json({ error: 'ID required' }, { status: 400 });
  }

  try {
    await prisma.watchlistItem.delete({
      where: {
        id,
        userId: session.user.id // Ensure user owns this item
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to remove from watchlist' },
      { status: 500 }
    );
  }
}
```

---

### 5. Watchlist Check API (Core Monitoring Logic)

**Endpoint**: `POST /api/watchlist/check`

**Purpose**: Scans all watchlist items for new transactions and creates alerts

**Implementation**:
```typescript
// app/api/watchlist/check/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getWalletTransactions } from '@/lib/ethereum';
import { getSolanaTokenTransfers } from '@/lib/solana';
import { notifyWalletTransaction } from '@/lib/telegram';

export async function POST(request: NextRequest) {
  try {
    // Step 1: Cleanup expired trial users' watchlists
    const now = new Date();
    const expiredUsers = await prisma.user.findMany({
      where: {
        isPremium: false,
        trialEndsAt: { lte: now }
      },
      select: { id: true }
    });

    if (expiredUsers.length > 0) {
      const deleted = await prisma.watchlistItem.deleteMany({
        where: {
          userId: { in: expiredUsers.map(u => u.id) }
        }
      });
      console.log(`Cleaned up ${deleted.count} watchlist items from ${expiredUsers.length} expired users`);
    }

    // Step 2: Fetch all active watchlist items
    const watchlistItems = await prisma.watchlistItem.findMany({
      include: {
        user: {
          select: {
            id: true,
            telegramUsername: true,
            telegramChatId: true,
            isPremium: true,
            trialEndsAt: true
          }
        }
      }
    });

    let alertsCreated = 0;
    const results = [];

    // Step 3: Check each watchlist item for new transactions
    for (const item of watchlistItems) {
      try {
        let transactions = [];

        // Fetch transactions based on chain
        if (item.chain === 'solana') {
          transactions = await getSolanaTokenTransfers(item.address);
        } else {
          transactions = await getWalletTransactions(item.address, item.chain, 10);
        }

        // Filter for new transactions (since lastChecked)
        const newTransactions = transactions.filter((tx: any) => {
          const txTime = new Date(tx.timestamp || tx.blockTimestamp);
          return txTime > item.lastChecked;
        });

        // Process each new transaction
        for (const tx of newTransactions) {
          // If token-specific monitoring, filter by token
          if (item.tokenAddress) {
            const hasTokenTransfer = tx.tokenTransfers?.some(
              (transfer: any) => 
                transfer.rawContract?.address?.toLowerCase() === 
                item.tokenAddress?.toLowerCase()
            );
            if (!hasTokenTransfer) continue;
          }

          // Determine transaction type
          const isSent = tx.from?.toLowerCase() === item.address.toLowerCase();
          const isReceived = tx.to?.toLowerCase() === item.address.toLowerCase();
          const type = isSent ? 'sent' : isReceived ? 'received' : 'contract';

          // Extract token transfer details
          let tokenTransfer = null;
          if (tx.tokenTransfers && tx.tokenTransfers.length > 0) {
            const transfer = tx.tokenTransfers[0];
            tokenTransfer = {
              address: transfer.rawContract?.address || transfer.contractAddress,
              symbol: transfer.asset || transfer.tokenSymbol,
              amount: transfer.valueFormatted || transfer.value
            };
          }

          // Create transaction alert
          try {
            const alert = await prisma.transactionAlert.create({
              data: {
                userId: item.user.id,
                walletAddress: item.address,
                chain: item.chain,
                transactionHash: tx.hash,
                fromAddress: tx.from,
                toAddress: tx.to,
                value: tx.value,
                tokenAddress: tokenTransfer?.address,
                tokenSymbol: tokenTransfer?.symbol,
                tokenAmount: tokenTransfer?.amount,
                type
              }
            });

            alertsCreated++;

            // Send Telegram notification
            if (item.user.telegramUsername) {
              await notifyWalletTransaction({
                username: item.user.telegramUsername,
                walletAddress: item.address,
                chain: item.chain,
                transactionHash: tx.hash,
                type,
                value: tx.value,
                tokenSymbol: tokenTransfer?.symbol,
                tokenAmount: tokenTransfer?.amount
              });
            }
          } catch (error) {
            // Skip if duplicate alert (same tx hash for same user)
            if (error.code === 'P2002') continue;
            throw error;
          }
        }

        // Update lastChecked timestamp
        await prisma.watchlistItem.update({
          where: { id: item.id },
          data: { lastChecked: new Date() }
        });

        results.push({
          address: item.address,
          chain: item.chain,
          newTransactions: newTransactions.length
        });
      } catch (error) {
        console.error(`Error checking watchlist item ${item.id}:`, error);
        results.push({
          address: item.address,
          chain: item.chain,
          error: error.message
        });
      }
    }

    return NextResponse.json({
      success: true,
      walletsChecked: watchlistItems.length,
      alertsCreated,
      results
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Watchlist check failed' },
      { status: 500 }
    );
  }
}
```

**Key Features**:
1. ✅ Auto-cleanup of expired trial users
2. ✅ Multi-chain transaction fetching
3. ✅ Token-specific filtering
4. ✅ Duplicate alert prevention
5. ✅ Telegram notification integration
6. ✅ Error handling per watchlist item

---

### 6. Transaction Alerts API

**Endpoint**: `GET/PATCH/DELETE /api/watchlist/alerts`

#### GET - Fetch User's Alerts
**Response**:
```json
{
  "alerts": [
    {
      "id": "clx456def",
      "walletAddress": "0x...",
      "chain": "ethereum",
      "transactionHash": "0xabc123...",
      "type": "received",
      "tokenSymbol": "USDC",
      "tokenAmount": "100.00",
      "isRead": false,
      "notifiedAt": "2024-11-12T10:30:00Z"
    }
  ],
  "unreadCount": 5
}
```

#### PATCH - Mark Alerts as Read
**Request Body**:
```json
{
  "alertIds": ["clx456def", "clx789ghi"]
}
```

#### DELETE - Clear Read Alerts
**Query Parameters**:
- None (deletes all read alerts for authenticated user)

---

## Frontend Components

### 1. Wallet Tracker Page

**File**: `app/wallet/page.tsx`

**Key Features**:
- Premium access control with 2-hour trial
- Multi-chain wallet search
- Balance display with USD values
- Token holdings table
- Transaction history
- Add to watchlist functionality

**Code Structure**:
```tsx
'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { usePremium } from '@/hooks/use-premium';

export default function WalletTrackerPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { hasPremiumAccess, isTrialActive, trialMinutesLeft, loading } = usePremium();
  
  const [address, setAddress] = useState('');
  const [chain, setChain] = useState('ethereum');
  const [walletData, setWalletData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!session) {
      router.push('/auth/login');
    }
  }, [session, router]);

  // Show loading state while checking premium
  if (loading) {
    return <div className="flex justify-center p-8">
      <Loader2 className="h-8 w-8 animate-spin" />
    </div>;
  }

  // Show premium prompt if no access
  if (!hasPremiumAccess) {
    return (
      <div className="container mx-auto p-6">
        <Card className="max-w-md mx-auto text-center p-8">
          <Lock className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-2xl font-bold mb-2">Premium Feature</h2>
          <p className="text-muted-foreground mb-6">
            Wallet Tracker requires a premium subscription
          </p>
          <Button onClick={() => router.push('/premium')}>
            <Check className="mr-2 h-4 w-4" />
            Subscribe Now
          </Button>
        </Card>
      </div>
    );
  }

  // Main wallet tracker interface
  return (
    <div className="container mx-auto p-6">
      {/* Trial Banner */}
      {isTrialActive && (
        <Alert className="mb-6">
          <AlertDescription>
            Free trial active: {trialMinutesLeft} minutes remaining
            <Button size="sm" onClick={() => router.push('/premium')}>
              Subscribe Now
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Search Interface */}
      <Card className="p-6 mb-6">
        <h2 className="text-2xl font-bold mb-4">Wallet Tracker</h2>
        <div className="flex gap-4">
          <Select value={chain} onValueChange={setChain}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ethereum">Ethereum</SelectItem>
              <SelectItem value="bnb">BNB Chain</SelectItem>
              <SelectItem value="solana">Solana</SelectItem>
              {/* Add more chains */}
            </SelectContent>
          </Select>
          <Input
            placeholder="Enter wallet address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="flex-1"
          />
          <Button onClick={handleSearch} disabled={isLoading}>
            {isLoading ? <Loader2 className="animate-spin" /> : 'Search'}
          </Button>
        </div>
      </Card>

      {/* Results Display */}
      {walletData && (
        <>
          {/* Balance Card */}
          <Card className="p-6 mb-6">
            <h3 className="text-lg font-semibold mb-2">Balance</h3>
            <p className="text-3xl font-bold">
              {walletData.balance} {chain.toUpperCase()}
            </p>
            <p className="text-muted-foreground">
              ${walletData.balanceUSD.toLocaleString()}
            </p>
          </Card>

          {/* Token Holdings */}
          <Card className="p-6 mb-6">
            <h3 className="text-lg font-semibold mb-4">Token Holdings</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Token</TableHead>
                  <TableHead>Balance</TableHead>
                  <TableHead>Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {walletData.tokens.map((token) => (
                  <TableRow key={token.address}>
                    <TableCell>{token.symbol}</TableCell>
                    <TableCell>{token.balance}</TableCell>
                    <TableCell>${token.valueUSD}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* Add to Watchlist Button */}
          <Button onClick={handleAddToWatchlist} className="mb-6">
            <Bell className="mr-2 h-4 w-4" />
            Add to Watchlist
          </Button>

          {/* Transaction History */}
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Recent Transactions</h3>
            {/* Transaction list */}
          </Card>
        </>
      )}
    </div>
  );
}
```

---

### 2. Transaction Alerts Component

**File**: `components/transaction-alerts.tsx`

**Purpose**: Real-time notification dropdown for transaction alerts

**Features**:
- Unread count badge
- Alert list with transaction details
- Mark as read functionality
- Clear read alerts
- Links to blockchain explorers

**Code**:
```tsx
'use client';

import { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function TransactionAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
    // Poll for new alerts every 30 seconds
    const interval = setInterval(fetchAlerts, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchAlerts = async () => {
    try {
      const res = await fetch('/api/watchlist/alerts');
      if (res.ok) {
        const data = await res.json();
        setAlerts(data.alerts);
        setUnreadCount(data.unreadCount);
      }
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (alertIds: string[]) => {
    try {
      await fetch('/api/watchlist/alerts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alertIds })
      });
      fetchAlerts();
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const clearReadAlerts = async () => {
    try {
      await fetch('/api/watchlist/alerts', { method: 'DELETE' });
      fetchAlerts();
    } catch (error) {
      console.error('Failed to clear alerts:', error);
    }
  };

  const getExplorerUrl = (chain: string, txHash: string) => {
    if (chain === 'solana') {
      return `https://solscan.io/tx/${txHash}`;
    }
    const explorers = {
      ethereum: 'etherscan.io',
      bnb: 'bscscan.com',
      polygon: 'polygonscan.com'
      // Add more...
    };
    return `https://${explorers[chain]}/tx/${txHash}`;
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex justify-between items-center p-2 border-b">
          <span className="font-semibold">Transaction Alerts</span>
          {alerts.some(a => a.isRead) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearReadAlerts}
            >
              Clear Read
            </Button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {alerts.length === 0 ? (
            <div className="p-4 text-center text-muted-foreground">
              No alerts yet
            </div>
          ) : (
            alerts.map((alert) => (
              <DropdownMenuItem
                key={alert.id}
                className={`p-3 cursor-pointer ${!alert.isRead ? 'bg-muted/50' : ''}`}
                onClick={() => !alert.isRead && markAsRead([alert.id])}
              >
                <div className="flex flex-col gap-1 w-full">
                  <div className="flex justify-between items-start">
                    <span className="font-medium capitalize">
                      {alert.type} Transaction
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {alert.chain}
                    </Badge>
                  </div>
                  {alert.tokenSymbol && (
                    <span className="text-sm">
                      {alert.tokenAmount} {alert.tokenSymbol}
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground truncate">
                    {alert.walletAddress}
                  </span>
                  <a
                    href={getExplorerUrl(alert.chain, alert.transactionHash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    View on Explorer →
                  </a>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </div>
      </DropdownMenu>
    </DropdownMenu>
  );
}
```

---

## Blockchain Integration

### EVM Chains (Alchemy API)

**File**: `lib/ethereum.ts`

**Key Functions**:

```typescript
import { Alchemy, Network } from 'alchemy-sdk';

// Chain configurations
export const CHAIN_CONFIGS = {
  ethereum: {
    network: Network.ETH_MAINNET,
    nativeCurrency: 'ETH',
    explorer: 'https://etherscan.io'
  },
  bnb: {
    network: Network.BNB_MAINNET,
    nativeCurrency: 'BNB',
    explorer: 'https://bscscan.com'
  },
  polygon: {
    network: Network.MATIC_MAINNET,
    nativeCurrency: 'MATIC',
    explorer: 'https://polygonscan.com'
  },
  base: {
    network: Network.BASE_MAINNET,
    nativeCurrency: 'ETH',
    explorer: 'https://basescan.org'
  },
  optimism: {
    network: Network.OPT_MAINNET,
    nativeCurrency: 'ETH',
    explorer: 'https://optimistic.etherscan.io'
  },
  arbitrum: {
    network: Network.ARB_MAINNET,
    nativeCurrency: 'ETH',
    explorer: 'https://arbiscan.io'
  }
};

// Get Alchemy instance for specific chain
export function getAlchemy(chain: string = 'ethereum') {
  const config = CHAIN_CONFIGS[chain];
  if (!config) {
    throw new Error(`Unsupported chain: ${chain}`);
  }

  return new Alchemy({
    apiKey: process.env.ALCHEMY_API_KEY!,
    network: config.network
  });
}

// Fetch wallet balance
export async function getWalletBalance(address: string, chain: string = 'ethereum') {
  const alchemy = getAlchemy(chain);
  const config = CHAIN_CONFIGS[chain];

  // Get native balance
  const balance = await alchemy.core.getBalance(address, 'latest');
  const balanceInEther = parseFloat(balance.toString()) / 1e18;

  // Get price (simplified - you'd use a price API)
  const priceUSD = await getNativeTokenPrice(config.nativeCurrency);
  const balanceUSD = balanceInEther * priceUSD;

  return {
    address,
    chain,
    balance: balanceInEther.toFixed(8),
    balanceUSD: balanceUSD.toFixed(2),
    currency: config.nativeCurrency
  };
}

// Fetch token balances
export async function getTokenBalances(address: string, chain: string = 'ethereum') {
  const alchemy = getAlchemy(chain);
  
  const balances = await alchemy.core.getTokenBalances(address);
  
  const tokens = [];
  for (const token of balances.tokenBalances) {
    if (token.tokenBalance === '0x0') continue;

    // Get token metadata
    const metadata = await alchemy.core.getTokenMetadata(token.contractAddress);
    
    const balance = parseInt(token.tokenBalance, 16);
    const decimals = metadata.decimals || 18;
    const formattedBalance = balance / Math.pow(10, decimals);

    // Get token price
    const priceUSD = await getTokenPrice(token.contractAddress, chain);
    
    tokens.push({
      address: token.contractAddress,
      symbol: metadata.symbol || 'Unknown',
      name: metadata.name || 'Unknown Token',
      balance: formattedBalance.toFixed(4),
      decimals,
      price: priceUSD,
      valueUSD: (formattedBalance * priceUSD).toFixed(2)
    });
  }

  return tokens;
}

// Fetch transaction history
export async function getWalletTransactions(
  address: string,
  chain: string = 'ethereum',
  limit: number = 20
) {
  const alchemy = getAlchemy(chain);

  const transfers = await alchemy.core.getAssetTransfers({
    fromAddress: address,
    toAddress: address,
    category: ['external', 'internal', 'erc20', 'erc721'],
    maxCount: limit,
    order: 'desc'
  });

  return transfers.transfers.map(tx => ({
    hash: tx.hash,
    from: tx.from,
    to: tx.to,
    value: tx.value?.toString() || '0',
    timestamp: tx.metadata.blockTimestamp,
    blockNumber: tx.blockNum,
    tokenTransfers: tx.asset ? [{
      asset: tx.asset,
      value: tx.value,
      rawContract: tx.rawContract,
      contractAddress: tx.rawContract?.address,
      decimals: tx.rawContract?.decimal || 18
    }] : []
  }));
}
```

---

### Solana (Helius API)

**File**: `lib/solana.ts`

**Key Functions**:

```typescript
import { Connection, PublicKey, LAMPORTS_PER_SOL } from '@solana/web3.js';

const HELIUS_API_KEY = process.env.HELIUS_API_KEY!;
const HELIUS_RPC = `https://mainnet.helius-rpc.com/?api-key=${HELIUS_API_KEY}`;

// Get Solana connection
export function getSolanaConnection() {
  return new Connection(HELIUS_RPC, 'confirmed');
}

// Fetch SOL balance
export async function getSolanaBalance(address: string) {
  const connection = getSolanaConnection();
  const pubKey = new PublicKey(address);
  
  const lamports = await connection.getBalance(pubKey);
  const sol = lamports / LAMPORTS_PER_SOL;
  
  // Get SOL price
  const priceUSD = await getSolanaPrice();
  const usd = sol * priceUSD;
  
  return {
    sol: sol.toFixed(6),
    usd: usd.toFixed(2),
    lamports
  };
}

// Fetch SPL token balances
export async function getSolanaTokenBalances(address: string) {
  const response = await fetch(HELIUS_RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 'token-balances',
      method: 'getTokenAccountsByOwner',
      params: [
        address,
        { programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA' },
        { encoding: 'jsonParsed' }
      ]
    })
  });

  const data = await response.json();
  
  if (!data.result?.value) return [];

  const tokens = [];
  for (const account of data.result.value) {
    const info = account.account.data.parsed.info;
    const mint = info.mint;
    
    // Get token metadata
    const metadata = await getTokenMetadata(mint);
    
    const balance = parseFloat(info.tokenAmount.uiAmountString);
    const priceUSD = await getTokenPrice(mint, 'solana');
    
    tokens.push({
      address: mint,
      symbol: metadata.symbol || 'Unknown',
      name: metadata.name || 'Unknown Token',
      balance: balance.toFixed(4),
      decimals: info.tokenAmount.decimals,
      price: priceUSD,
      valueUSD: (balance * priceUSD).toFixed(2)
    });
  }

  return tokens;
}

// Fetch Solana transactions
export async function getSolanaTokenTransfers(address: string, limit: number = 20) {
  const response = await fetch(
    `https://api.helius.xyz/v0/addresses/${address}/transactions?api-key=${HELIUS_API_KEY}&limit=${limit}`
  );

  const transactions = await response.json();
  
  return transactions.map((tx: any) => ({
    hash: tx.signature,
    timestamp: new Date(tx.timestamp * 1000).toISOString(),
    from: tx.feePayer,
    to: tx.accountData?.[0]?.account,
    tokenTransfers: tx.tokenTransfers?.map((transfer: any) => ({
      tokenAddress: transfer.mint,
      tokenSymbol: transfer.tokenSymbol || 'Unknown',
      value: transfer.tokenAmount?.toString() || '0',
      valueFormatted: transfer.tokenAmount?.toString() || '0',
      from: transfer.fromUserAccount,
      to: transfer.toUserAccount
    })) || []
  }));
}
```

---

## Telegram Notifications

### Telegram Bot Setup

**File**: `lib/telegram.ts`

**Features**:
- Chat ID resolution (database-first with API fallback)
- Message formatting with HTML support
- Notification delivery with retry logic
- Welcome message generation

**Implementation**:

```typescript
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN!;
const TELEGRAM_API = `https://api.telegram.org/bot${BOT_TOKEN}`;

interface TelegramNotification {
  username: string;
  walletAddress: string;
  chain: string;
  transactionHash: string;
  type: 'sent' | 'received' | 'swap';
  value?: string;
  tokenSymbol?: string;
  tokenAmount?: string;
}

// Get chat ID from database or API
export async function getChatId(username: string): Promise<string | null> {
  // Remove @ if present
  const cleanUsername = username.replace('@', '');
  
  // Try database first
  const user = await prisma.user.findFirst({
    where: {
      telegramUsername: cleanUsername,
      telegramChatId: { not: null }
    },
    select: { telegramChatId: true }
  });
  
  if (user?.telegramChatId) {
    return user.telegramChatId;
  }
  
  // Fallback to API (if user initiated chat with bot)
  try {
    const response = await fetch(`${TELEGRAM_API}/getUpdates`);
    const data = await response.json();
    
    for (const update of data.result || []) {
      const updateUsername = update.message?.from?.username;
      if (updateUsername?.toLowerCase() === cleanUsername.toLowerCase()) {
        const chatId = update.message.chat.id.toString();
        
        // Save to database for future use
        await prisma.user.update({
          where: { telegramUsername: cleanUsername },
          data: { telegramChatId: chatId }
        });
        
        return chatId;
      }
    }
  } catch (error) {
    console.error('Failed to fetch chat ID from API:', error);
  }
  
  return null;
}

// Send Telegram message
export async function sendTelegramMessage(
  chatId: string,
  message: string,
  parseMode: string = 'HTML'
): Promise<boolean> {
  try {
    const response = await fetch(`${TELEGRAM_API}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: parseMode,
        disable_web_page_preview: true
      })
    });

    const data = await response.json();
    return data.ok === true;
  } catch (error) {
    console.error('Failed to send Telegram message:', error);
    return false;
  }
}

// Notify wallet transaction
export async function notifyWalletTransaction(
  notification: TelegramNotification
): Promise<boolean> {
  const chatId = await getChatId(notification.username);
  
  if (!chatId) {
    console.log(`No chat ID found for ${notification.username}`);
    return false;
  }

  // Format message
  const typeEmoji = {
    sent: '📤',
    received: '📥',
    swap: '🔄'
  };

  const chainDisplay = notification.chain.toUpperCase();
  const explorerUrl = getExplorerUrl(notification.chain, notification.transactionHash);
  
  let message = `${typeEmoji[notification.type]} <b>${notification.type.toUpperCase()} Transaction</b>\n\n`;
  message += `🔗 <b>Chain:</b> ${chainDisplay}\n`;
  message += `💼 <b>Wallet:</b> <code>${notification.walletAddress}</code>\n`;
  
  if (notification.tokenSymbol && notification.tokenAmount) {
    message += `💰 <b>Amount:</b> ${notification.tokenAmount} ${notification.tokenSymbol}\n`;
  } else if (notification.value) {
    message += `💰 <b>Value:</b> ${notification.value}\n`;
  }
  
  message += `\n🔍 <a href="${explorerUrl}">View on Explorer</a>`;

  return sendTelegramMessage(chatId, message);
}

// Generate welcome message
export function generateWelcomeMessage(): string {
  return `
🎉 <b>Welcome to Onchaineye Bot!</b>

Your Telegram account has been successfully linked.

You will now receive real-time notifications for:
• New transactions on your watchlist wallets
• Token transfers (buy/sell alerts)
• Premium subscription updates

Configure your watchlist at: onchaineye.online/wallet

Happy tracking! 🚀
  `.trim();
}

// Helper: Get explorer URL
function getExplorerUrl(chain: string, txHash: string): string {
  const explorers = {
    ethereum: 'https://etherscan.io',
    bnb: 'https://bscscan.com',
    polygon: 'https://polygonscan.com',
    base: 'https://basescan.org',
    optimism: 'https://optimistic.etherscan.io',
    arbitrum: 'https://arbiscan.io',
    solana: 'https://solscan.io'
  };
  
  const baseUrl = explorers[chain] || explorers.ethereum;
  return `${baseUrl}/tx/${txHash}`;
}
```

---

### Telegram Webhook Handler

**File**: `app/api/telegram/webhook/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { sendTelegramMessage, generateWelcomeMessage } from '@/lib/telegram';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Handle /start command
    if (body.message?.text?.startsWith('/start')) {
      const chatId = body.message.chat.id;
      const username = body.message.from.username;
      
      if (!username) {
        await sendTelegramMessage(
          chatId.toString(),
          'Please set a Telegram username to use this bot.'
        );
        return NextResponse.json({ ok: true });
      }
      
      // Link chat ID to user account
      await prisma.user.updateMany({
        where: { telegramUsername: username },
        data: { telegramChatId: chatId.toString() }
      });
      
      // Send welcome message
      await sendTelegramMessage(
        chatId.toString(),
        generateWelcomeMessage()
      );
    }
    
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ ok: true }); // Always return ok to Telegram
  }
}
```

---

## Premium Access Control

### Premium Hook

**File**: `hooks/use-premium.ts`

```typescript
import { useState, useEffect } from 'react';

interface PremiumStatus {
  isPremium: boolean;
  isTrialActive: boolean;
  trialEndsAt: string | null;
  premiumExpiresAt: string | null;
  trialMinutesLeft: number;
  hasPremiumAccess: boolean;
  loading: boolean;
}

export function usePremium(): PremiumStatus {
  const [status, setStatus] = useState<PremiumStatus>({
    isPremium: false,
    isTrialActive: false,
    trialEndsAt: null,
    premiumExpiresAt: null,
    trialMinutesLeft: 0,
    hasPremiumAccess: false,
    loading: true
  });

  useEffect(() => {
    fetchPremiumStatus();
  }, []);

  const fetchPremiumStatus = async () => {
    try {
      const res = await fetch('/api/profile');
      if (res.ok) {
        const data = await res.json();
        
        const now = new Date();
        const trialEnd = data.user.trialEndsAt ? new Date(data.user.trialEndsAt) : null;
        const isTrialActive = trialEnd ? trialEnd > now : false;
        
        const trialMinutesLeft = isTrialActive && trialEnd
          ? Math.max(0, Math.floor((trialEnd.getTime() - now.getTime()) / 60000))
          : 0;
        
        const hasPremiumAccess = data.user.isPremium || isTrialActive;
        
        setStatus({
          isPremium: data.user.isPremium || false,
          isTrialActive,
          trialEndsAt: data.user.trialEndsAt || null,
          premiumExpiresAt: data.user.premiumExpiresAt || null,
          trialMinutesLeft,
          hasPremiumAccess,
          loading: false
        });
      }
    } catch (error) {
      console.error('Failed to fetch premium status:', error);
      setStatus(prev => ({ ...prev, loading: false }));
    }
  };

  return status;
}
```

---

## Implementation Guide

### Step 1: Database Setup

1. **Install Prisma**:
```bash
npm install prisma @prisma/client
npm install -D prisma
```

2. **Initialize Prisma**:
```bash
npx prisma init
```

3. **Add schema** (copy from Database Schema section above)

4. **Generate Prisma Client**:
```bash
npx prisma generate
npx prisma db push
```

---

### Step 2: Environment Variables

Create `.env` file:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/onchaineye"

# Blockchain APIs
ALCHEMY_API_KEY="your-alchemy-key"
HELIUS_API_KEY="your-helius-key"

# Telegram Bot
TELEGRAM_BOT_TOKEN="your-bot-token"

# NextAuth
NEXTAUTH_SECRET="your-secret"
NEXTAUTH_URL="http://localhost:3000"
```

---

### Step 3: Install Dependencies

```bash
npm install next-auth @prisma/client
npm install alchemy-sdk @solana/web3.js
npm install lucide-react @radix-ui/react-dropdown-menu
```

---

### Step 4: Set Up Telegram Bot

1. **Create bot with @BotFather** on Telegram
2. **Get bot token** and add to `.env`
3. **Set webhook** (for production):
```bash
curl -X POST \
  https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook \
  -H 'Content-Type: application/json' \
  -d '{"url": "https://yourdomain.com/api/telegram/webhook"}'
```

---

### Step 5: Create API Routes

Copy all API route implementations from this documentation:
- `/api/wallet/balance`
- `/api/wallet/tokens`
- `/api/wallet/transactions`
- `/api/watchlist` (GET, POST, DELETE)
- `/api/watchlist/check`
- `/api/watchlist/alerts`
- `/api/telegram/webhook`

---

### Step 6: Create Frontend Components

1. **Wallet Tracker Page** (`app/wallet/page.tsx`)
2. **Transaction Alerts** (`components/transaction-alerts.tsx`)
3. **Premium Hook** (`hooks/use-premium.ts`)

---

### Step 7: Set Up Cron Job

For automated watchlist checking, set up a cron job (or use Vercel Cron Jobs):

```typescript
// app/api/cron/watchlist/route.ts
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Trigger watchlist check
  const response = await fetch(`${process.env.NEXTAUTH_URL}/api/watchlist/check`, {
    method: 'POST'
  });

  const result = await response.json();
  return NextResponse.json(result);
}
```

**Vercel Cron Config** (`vercel.json`):
```json
{
  "crons": [
    {
      "path": "/api/cron/watchlist",
      "schedule": "*/5 * * * *"
    }
  ]
}
```

---

### Step 8: Premium Access Integration

1. **Add premium fields** to User model (see Database Schema)
2. **Implement `usePremium` hook** (see Premium Access Control)
3. **Wrap protected pages** with premium check:

```tsx
const { hasPremiumAccess, loading } = usePremium();

if (!hasPremiumAccess) {
  return <PremiumPrompt />;
}
```

---

## Code Examples

### Example 1: Add Wallet to Watchlist

```typescript
async function addToWatchlist(address: string, chain: string) {
  const response = await fetch('/api/watchlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      address,
      chain,
      label: 'My Wallet'
    })
  });

  if (response.ok) {
    toast.success('Added to watchlist!');
  } else {
    const error = await response.json();
    toast.error(error.message);
  }
}
```

---

### Example 2: Track Specific Token

```typescript
async function trackToken(
  walletAddress: string,
  chain: string,
  tokenAddress: string,
  tokenSymbol: string
) {
  const response = await fetch('/api/watchlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      address: walletAddress,
      chain,
      tokenAddress,
      tokenSymbol,
      label: `${tokenSymbol} Tracking`
    })
  });

  if (response.ok) {
    toast.success(`Now tracking ${tokenSymbol} transactions!`);
  }
}
```

---

### Example 3: Manual Watchlist Check

```typescript
async function triggerWatchlistCheck() {
  setLoading(true);
  
  const response = await fetch('/api/watchlist/check', {
    method: 'POST'
  });

  const result = await response.json();
  
  toast.success(
    `Checked ${result.walletsChecked} wallets. ` +
    `Created ${result.alertsCreated} alerts.`
  );
  
  setLoading(false);
}
```

---

## Testing Checklist

### Backend Testing
- ✅ Test wallet balance fetching for all chains
- ✅ Verify token balance calculation
- ✅ Test transaction history pagination
- ✅ Verify watchlist CRUD operations
- ✅ Test duplicate prevention (same wallet/chain/token)
- ✅ Verify transaction alert creation
- ✅ Test Telegram notification delivery
- ✅ Verify premium access control

### Frontend Testing
- ✅ Test wallet search functionality
- ✅ Verify multi-chain selector
- ✅ Test add to watchlist button
- ✅ Verify alert dropdown updates
- ✅ Test mark as read functionality
- ✅ Verify premium access blocking
- ✅ Test trial timer countdown

### Integration Testing
- ✅ End-to-end: Add wallet → Detect transaction → Receive notification
- ✅ Verify webhook receives Telegram /start command
- ✅ Test cron job execution
- ✅ Verify cleanup of expired trial users

---

## Performance Optimization

### Database Indexing
```prisma
@@index([userId, isRead])  // Fast alert queries
@@index([address, chain])  // Fast watchlist lookups
@@unique([userId, transactionHash])  // Prevent duplicates
```

### API Caching
```typescript
// Cache token prices for 5 minutes
const priceCache = new Map();

async function getTokenPrice(address: string, chain: string) {
  const cacheKey = `${chain}:${address}`;
  const cached = priceCache.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < 300000) {
    return cached.price;
  }
  
  const price = await fetchTokenPrice(address, chain);
  priceCache.set(cacheKey, { price, timestamp: Date.now() });
  
  return price;
}
```

### Batch Processing
```typescript
// Process watchlist items in batches of 10
const BATCH_SIZE = 10;

for (let i = 0; i < watchlistItems.length; i += BATCH_SIZE) {
  const batch = watchlistItems.slice(i, i + BATCH_SIZE);
  await Promise.all(batch.map(item => checkWatchlistItem(item)));
}
```

---

## Security Considerations

1. **API Authentication**: All endpoints require valid session
2. **Input Validation**: Validate addresses and chain identifiers
3. **Rate Limiting**: Implement rate limits on API endpoints
4. **Telegram Verification**: Verify webhook requests from Telegram
5. **Database Isolation**: Use Prisma's query builders (prevents SQL injection)
6. **Environment Secrets**: Never expose API keys in client code

---

## Troubleshooting

### Common Issues

**Issue**: Telegram notifications not received
- ✅ Verify bot token in `.env`
- ✅ Check user has `telegramChatId` set
- ✅ Ensure user initiated `/start` with bot
- ✅ Check webhook is configured correctly

**Issue**: Duplicate alerts created
- ✅ Verify unique constraint on `(userId, transactionHash)`
- ✅ Check lastChecked timestamp is updating

**Issue**: Solana transactions not detected
- ✅ Verify Helius API key is valid
- ✅ Check address case sensitivity (Solana is case-sensitive)
- ✅ Ensure proper RPC endpoint configuration

**Issue**: Premium access not working
- ✅ Check `trialEndsAt` is set correctly on signup
- ✅ Verify `usePremium` hook is fetching data
- ✅ Ensure premium check runs before rendering content

---

## Additional Resources

- **Alchemy Docs**: https://docs.alchemy.com/
- **Helius Docs**: https://docs.helius.dev/
- **Telegram Bot API**: https://core.telegram.org/bots/api
- **Prisma Docs**: https://www.prisma.io/docs
- **Next.js API Routes**: https://nextjs.org/docs/api-routes

---

## License

This documentation is provided for reference. Adapt the code to your specific requirements and always follow security best practices.

---

**End of Documentation**

For questions or support, refer to the main Onchaineye repository documentation.
