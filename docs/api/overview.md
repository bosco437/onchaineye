
# API Overview

Onchaineye provides a comprehensive REST API for integrating blockchain analytics into your applications. All API endpoints require authentication unless specified otherwise.

## Base URL

```
Production: https://onchaineye.online/api
Development: http://localhost:3000/api
```

## Authentication

### Session-Based Authentication

Onchaineye uses NextAuth.js for session management:

```javascript
// Login
POST /api/auth/signin
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "yourpassword"
}
```

### Authenticated Requests

After logging in, your session cookie is automatically included in subsequent requests.

```javascript
// Example authenticated request
fetch('/api/wallet/balance?address=0x...&chain=ethereum', {
  credentials: 'include' // Include session cookie
})
```

## Response Format

### Success Response

```json
{
  "success": true,
  "data": {
    // Response data
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

## Common Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 429 | Rate Limit Exceeded |
| 500 | Internal Server Error |

## API Categories

### Wallet APIs

Track wallet balances, tokens, and transactions:

- `GET /api/wallet/balance` - Get wallet native balance
- `GET /api/wallet/tokens` - Get token holdings
- `GET /api/wallet/transactions` - Get transaction history

[View Wallet APIs Documentation →](wallet.md)

### Token APIs

Analyze tokens and get market data:

- `GET /api/token/info` - Get token metadata
- `GET /api/token/holders` - Get token holders
- `GET /api/token/analytics` - Get token analytics

[View Token APIs Documentation →](token.md)

### Watchlist APIs

Manage watchlists and alerts:

- `GET /api/watchlist` - Get user watchlist
- `POST /api/watchlist` - Add wallet to watchlist
- `DELETE /api/watchlist` - Remove from watchlist
- `GET /api/watchlist/alerts` - Get transaction alerts
- `POST /api/watchlist/check` - Trigger watchlist check

[View Watchlist APIs Documentation →](watchlist.md)

### Premium APIs

Manage premium subscriptions:

- `GET /api/profile` - Get user profile and subscription status
- `POST /api/premium/submit` - Submit payment for verification
- `POST /api/premium/approve` - Approve payment (admin only)
- `GET /api/premium/pending` - Get pending payments (admin only)

[View Premium APIs Documentation →](premium.md)

### Audit APIs

Audit smart contracts:

- `POST /api/audit/analyze` - Analyze smart contract

### Bubble Maps APIs

Get token holder distribution:

- `GET /api/bubble-maps/holders` - Get holder distribution data

### Calendar APIs

Manage token launches:

- `GET /api/launches` - Get token launches
- `POST /api/launches` - Submit token launch
- `POST /api/launches/[id]/approve` - Approve launch (admin only)

## Rate Limiting

### Free Tier
- 100 requests per 15 minutes per user
- Burst limit: 20 requests per minute

### Premium Tier
- 1000 requests per 15 minutes per user
- Burst limit: 100 requests per minute

### Rate Limit Headers

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1638360000
```

## Supported Chains

All blockchain-related endpoints support these chains via the `chain` parameter:

| Chain | Parameter Value |
|-------|----------------|
| Ethereum | `ethereum` |
| BNB Smart Chain | `bsc` |
| Base | `base` |
| Polygon | `polygon` |
| Optimism | `optimism` |
| Arbitrum | `arbitrum` |
| Solana | `solana` |

## Error Codes

| Code | Description |
|------|-------------|
| `UNAUTHORIZED` | User not authenticated |
| `FORBIDDEN` | Insufficient permissions |
| `INVALID_ADDRESS` | Invalid wallet/contract address |
| `INVALID_CHAIN` | Unsupported blockchain |
| `PREMIUM_REQUIRED` | Premium subscription needed |
| `RATE_LIMIT_EXCEEDED` | Too many requests |
| `INVALID_PAYMENT` | Payment verification failed |
| `ALREADY_EXISTS` | Resource already exists |
| `NOT_FOUND` | Resource not found |

## SDK Examples

### JavaScript/TypeScript

```typescript
// Fetch wallet balance
async function getWalletBalance(address: string, chain: string) {
  const response = await fetch(
    `/api/wallet/balance?address=${address}&chain=${chain}`,
    { credentials: 'include' }
  );
  
  if (!response.ok) {
    throw new Error('Failed to fetch balance');
  }
  
  return await response.json();
}
```

### cURL

```bash
# Login first to get session cookie
curl -X POST https://onchaineye.online/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"pass"}' \
  -c cookies.txt

# Use session cookie for authenticated requests
curl https://onchaineye.online/api/wallet/balance?address=0x...&chain=ethereum \
  -b cookies.txt
```

## Best Practices

### 1. Error Handling

Always implement proper error handling:

```typescript
try {
  const data = await apiCall();
  // Handle success
} catch (error) {
  if (error.code === 'PREMIUM_REQUIRED') {
    // Redirect to premium page
  } else if (error.code === 'RATE_LIMIT_EXCEEDED') {
    // Wait and retry
  } else {
    // Show generic error
  }
}
```

### 2. Caching

Cache responses when appropriate:

```typescript
const cache = new Map();

async function getTokenInfo(address: string, chain: string) {
  const key = `${chain}:${address}`;
  
  if (cache.has(key)) {
    return cache.get(key);
  }
  
  const data = await fetch(`/api/token/info?address=${address}&chain=${chain}`);
  cache.set(key, data);
  
  return data;
}
```

### 3. Rate Limit Handling

Respect rate limits:

```typescript
async function fetchWithRetry(url: string, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url);
      
      if (response.status === 429) {
        const resetTime = response.headers.get('X-RateLimit-Reset');
        await new Promise(resolve => setTimeout(resolve, resetTime - Date.now()));
        continue;
      }
      
      return response;
    } catch (error) {
      if (i === retries - 1) throw error;
    }
  }
}
```

## Webhooks

Currently, Onchaineye does not support webhooks. For real-time updates, use:
- Telegram notifications (for watchlist alerts)
- Polling (with appropriate intervals)
- WebSocket connections (planned for future release)

## Support

For API support and questions:
- Check endpoint-specific documentation
- Review error codes and messages
- Contact support via the contact page

## Next Steps

- [Authentication Guide](authentication.md)
- [Wallet APIs](wallet.md)
- [Token APIs](token.md)
- [Watchlist APIs](watchlist.md)
