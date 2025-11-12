
# Wallet Tracker

**Status:** Premium Feature (Free during 2-hour trial)

The Wallet Tracker allows you to monitor any wallet address across multiple blockchain networks, providing real-time balance information, token holdings, and transaction history.

## Supported Networks

- Ethereum
- BNB Smart Chain
- Base
- Polygon
- Optimism
- Arbitrum
- Solana

## How to Track a Wallet

### Step 1: Select Network

1. Navigate to **Wallet Tracker** from the main menu
2. Click the network dropdown
3. Select your desired blockchain network

### Step 2: Enter Address

1. Paste the wallet address in the search field
2. The address format varies by network:
   - **EVM chains:** 0x... (42 characters)
   - **Solana:** Base58 address (32-44 characters)
3. Click **"Track Wallet"**

### Step 3: View Results

The wallet tracker displays three main sections:

#### Native Balance
- Native token balance (ETH, BNB, SOL, etc.)
- Current USD value
- Last updated timestamp

#### Token Holdings
- List of all tokens held
- Token symbol and name
- Balance amount
- USD value (when available)

#### Transaction History
- Recent transactions (last 10)
- Transaction hash
- Type (Send/Receive/Contract Interaction)
- Amount and timestamp
- Direct link to block explorer

## Adding to Watchlist

From the Wallet Tracker, you can add wallets to your Watchlist for real-time monitoring:

1. Click **"Add to Watchlist"** button
2. (Optional) Enter a nickname for the wallet
3. (Optional) Track specific tokens by clicking **"Track Token"**
4. Receive instant Telegram notifications for all transactions

[Learn more about Watchlist →](watchlist.md)

## Use Cases

### For Traders
- Monitor whale wallets for trading signals
- Track your own portfolio across chains
- Watch competitor wallets

### For Investors
- Monitor project team wallets
- Track token distribution
- Verify transaction activity

### For Security
- Monitor suspicious addresses
- Track stolen funds
- Investigate wallet activity

## Chain-Specific Features

### EVM Chains
- Full ERC-20 token support
- Contract interaction history
- Internal transactions

### Solana
- SPL token support
- Token metadata
- Program interactions

## Limitations

### Free Trial
During your 2-hour free trial, you have full access to the Wallet Tracker with no limitations.

### After Trial (Without Premium)
- Wallet Tracker is locked
- Existing watchlist items are removed
- Must upgrade to Premium to regain access

### Premium
- Unlimited wallet tracking
- Unlimited watchlist entries
- Real-time transaction alerts

## Tips & Tricks

### Multiple Wallets
Track multiple wallets by:
1. Adding them to your Watchlist
2. Using custom nicknames for easy identification
3. Setting up token-specific alerts

### Transaction Monitoring
For the best monitoring experience:
1. Enable Telegram notifications
2. Add wallets to Watchlist
3. Track specific tokens of interest

### Cross-Chain Tracking
- Track the same entity across multiple chains
- Use consistent nicknames
- Monitor for cross-chain movements

## Error Handling

### "Invalid Address"
- Verify the address format matches the selected chain
- Remove any extra spaces or characters
- Ensure you've selected the correct network

### "No Data Available"
- The wallet might be new with no transactions
- Try a different network
- Check if the address is correct

### "Rate Limit Exceeded"
- Wait a few moments before trying again
- The system automatically retries failed requests

## API Integration

Developers can integrate wallet tracking into their applications using our API:

```javascript
// Track wallet balance
GET /api/wallet/balance?address={address}&chain={chain}

// Get token holdings
GET /api/wallet/tokens?address={address}&chain={chain}

// Get transaction history
GET /api/wallet/transactions?address={address}&chain={chain}
```

[View API Documentation →](../api/wallet.md)

## Next Steps

- Set up [Watchlist Alerts](watchlist.md)
- Explore [Token Analyzer](token-analyzer.md)
- Learn about [Premium Benefits](../premium/benefits.md)
