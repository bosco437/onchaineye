
# Watchlist & Real-time Alerts

**Status:** Premium Feature (Free during 2-hour trial)

The Watchlist feature allows you to monitor multiple wallets across different blockchains and receive instant Telegram notifications for all transactions.

## Overview

- Monitor unlimited wallets
- Track across all supported chains
- Real-time transaction detection
- Instant Telegram notifications
- Token-specific tracking
- Buy/sell notifications

## Setting Up Telegram

### Step 1: Add Username to Profile

1. Go to your **Profile** page
2. Enter your Telegram username (without @)
3. Click **"Save Changes"**

### Step 2: Start the Bot

1. Open Telegram
2. Search for `@Onchaineye_bot`
3. Click **"Start"** to activate
4. You'll receive a welcome message

### Step 3: Test Connection

Add a wallet to your watchlist and trigger a test alert to verify notifications are working.

## Adding Wallets to Watchlist

### From Wallet Tracker

1. Navigate to **Wallet Tracker**
2. Track a wallet
3. Click **"Add to Watchlist"**
4. (Optional) Enter a nickname
5. Click **"Add to Watchlist"**

### Custom Configuration

**Wallet Nickname:**
- Give wallets memorable names
- Example: "Whale #1", "Team Wallet", "My Portfolio"

**Track All Transactions:**
- Monitor all incoming/outgoing transactions
- Receive alerts for every movement

## Token-Specific Tracking

Monitor specific token trades from a wallet:

### Setup Token Tracking

1. Add wallet to watchlist
2. Click **"Track Token"** button
3. Select the blockchain network
4. Enter the token contract address
5. Save configuration

### Buy/Sell Alerts

When tracking specific tokens:
- 🟢 **BUY Alert:** Wallet acquires the token
- 🔴 **SELL Alert:** Wallet sells the token
- Amount and USD value included
- Direct link to transaction

### Multiple Token Tracking

- Track multiple tokens per wallet
- Each token triggers separate alerts
- Color-coded by transaction type

## Alert Types

### Transaction Classifications

**🟢 BUY**
- Wallet acquired tokens
- Shows amount and value
- Highlights in green

**🔴 SELL**
- Wallet sold tokens
- Shows amount and value
- Highlights in red

**📥 RECEIVE**
- Wallet received native tokens/NFTs
- General incoming transaction
- Blue indicator

**📤 SEND**
- Wallet sent tokens
- Outgoing transaction
- Orange indicator

**🔄 TOKEN_TRANSFER**
- Generic token movement
- Purple indicator

## Notification System

### Telegram Notifications

**Alert Contents:**
- Transaction type (BUY/SELL/RECEIVE/SEND)
- Wallet nickname or address
- Token symbol and amount
- USD value (when available)
- Transaction hash
- Direct explorer link
- Timestamp

**Example Alert:**
```
🟢 BUY ALERT

Wallet: Whale #1
Bought: 1,234 $TOKEN
Value: ~$5,678
Network: Ethereum

View: https://etherscan.io/tx/0x...
Time: 2:30 PM
```

### In-App Alerts

**Bell Icon:**
- Shows unread alert count
- Red badge for new alerts
- Click to view all alerts

**Alert Panel:**
- Slide-out panel with all alerts
- Mark individual alerts as read
- Mark all as read
- Clear read alerts
- Filter by status

## Managing Alerts

### Viewing Alerts

1. Click the bell icon in the top navigation
2. Alert panel slides out from the right
3. Scroll through all alerts
4. Click transaction links to view on explorer

### Alert Actions

**Mark as Read:**
- Click checkmark icon on individual alert
- Removes blue indicator
- Reduces unread count

**Mark All Read:**
- Button at top of alert panel
- Marks all alerts as read instantly

**Clear Read Alerts:**
- Permanently delete read alerts
- Keeps unread alerts
- Frees up storage

### Alert Organization

Alerts are sorted by:
1. Unread first (blue background)
2. Most recent at top
3. Transaction type color coding

## Watchlist Management

### Viewing Your Watchlist

Your watchlist is accessible from the **Dashboard** or **Profile** page.

**Display Information:**
- Wallet address
- Custom nickname
- Network/chain
- Tracked tokens
- Date added

### Editing Watchlist Items

**Change Nickname:**
1. Click edit icon
2. Update nickname
3. Save changes

**Add/Remove Token Tracking:**
1. Click "Track Token" or remove icon
2. Manage token addresses
3. Save configuration

### Removing from Watchlist

1. Click delete/trash icon
2. Confirm removal
3. Wallet is removed
4. Alerts stop immediately

## Real-time Monitoring

### How It Works

**Automatic Scanning:**
- System checks watchlists every 30 seconds
- Fetches latest transactions
- Compares with previous scan
- Creates alerts for new activity

**Manual Trigger (Admin Only):**
- Admins can trigger immediate scan
- Useful for testing
- Available in Profile page

### Detection Logic

The system identifies:
- New transactions since last check
- Transaction type and direction
- Token movements
- Buy/sell patterns for tracked tokens

## Premium Trial & Access

### During Free Trial (2 hours)

- ✅ Add unlimited wallets
- ✅ Track unlimited tokens
- ✅ Receive all alerts
- ✅ Full Telegram integration

### Trial Expiration

When trial expires:
- ⚠️ All watchlist items are **automatically removed**
- ⚠️ No new alerts generated
- ⚠️ Historical alerts remain visible
- 🔒 Must upgrade to Premium to re-add wallets

### Premium Access

With Premium subscription:
- ✅ Unlimited watchlist entries
- ✅ Unlimited token tracking
- ✅ Continuous monitoring
- ✅ 30 days of access

## Use Cases

### For Whale Watching

**Track Large Holders:**
- Monitor whale wallets
- Get alerts when they move funds
- Track their token purchases
- Follow their trading patterns

**Trading Signals:**
- React to whale movements
- Copy successful traders
- Avoid selling when whales buy

### For Portfolio Management

**Monitor Your Wallets:**
- Track your own addresses
- Get notified of incoming funds
- Monitor outgoing transactions
- Security alerts for unexpected activity

### For Team Monitoring

**Project Teams:**
- Watch team wallet movements
- Track token unlocks
- Monitor insider activity
- Verify transparent operations

### For Security

**Compromised Wallets:**
- Watch suspicious addresses
- Track stolen funds
- Monitor hacker wallets
- Alert on fund movements

## Best Practices

### Telegram Setup

✅ **Do:**
- Add correct username to profile
- Start chat with bot immediately
- Test with one wallet first
- Keep bot conversation active

❌ **Don't:**
- Use @ symbol in username
- Block the bot
- Ignore welcome message
- Delete bot conversation

### Watchlist Organization

✅ **Do:**
- Use descriptive nicknames
- Organize by purpose
- Remove unused entries
- Track important tokens only

❌ **Don't:**
- Add duplicate wallets
- Leave generic names
- Track too many low-activity wallets
- Forget to clean up old entries

### Alert Management

✅ **Do:**
- Review alerts regularly
- Mark as read when checked
- Clear old alerts periodically
- Act on important signals

❌ **Don't:**
- Ignore critical alerts
- Let unread alerts pile up
- Delete alerts too quickly
- Miss trading opportunities

## Troubleshooting

### Not Receiving Telegram Notifications

**Check:**
1. ✅ Telegram username in profile is correct
2. ✅ Started chat with @Onchaineye_bot
3. ✅ Clicked "Start" button in Telegram
4. ✅ Haven't blocked the bot
5. ✅ Bot hasn't been deleted from contacts

**Fix:**
- Update username in profile
- Restart conversation with bot
- Check notification settings

### Alerts Not Appearing

**Possible Causes:**
- Wallet has no new transactions
- System scan hasn't run yet (wait 30 seconds)
- Wallet address is incorrect
- Network connectivity issues

**Solutions:**
- Verify wallet address
- Wait for next scan cycle
- Check network selection
- Trigger manual scan (admin only)

### Duplicate Alerts

This shouldn't happen, but if it does:
- Report to admin
- Clear duplicate alerts
- System prevents duplicates by transaction hash

## API Integration

Developers can integrate watchlist features:

```javascript
// Get user watchlist
GET /api/watchlist

// Add to watchlist
POST /api/watchlist
Body: { address, chain, name, type }

// Remove from watchlist  
DELETE /api/watchlist?id={watchlistId}

// Get alerts
GET /api/watchlist/alerts

// Mark alerts as read
PATCH /api/watchlist/alerts
Body: { alertIds: [...] }

// Clear read alerts
DELETE /api/watchlist/alerts

// Trigger check (requires auth)
POST /api/watchlist/check
```

[View API Documentation →](../api/watchlist.md)

## Future Features

Coming soon:
- Custom alert filters
- Price alerts
- Trading volume alerts
- Multi-condition alerts
- Alert scheduling
- Discord integration
- Email notifications

## Next Steps

- Set up [Telegram Bot](../integrations/telegram.md)
- Learn about [Wallet Tracker](wallet-tracker.md)
- Review [Premium Benefits](../premium/benefits.md)
- Explore [Token Analyzer](token-analyzer.md)
