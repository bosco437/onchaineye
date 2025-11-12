
# Telegram Integration

Onchaineye integrates with Telegram to provide real-time transaction alerts directly to your Telegram account.

## Overview

The Telegram integration enables:
- Real-time watchlist alerts
- Transaction notifications
- Buy/sell alerts for tracked tokens
- Payment confirmations
- Premium subscription updates

## Setting Up Telegram

### Prerequisites

1. Active Telegram account
2. Telegram username (Settings → Edit Profile → Username)
3. Onchaineye account

### Step-by-Step Setup

#### 1. Add Username to Profile

1. Log into Onchaineye
2. Navigate to **Profile** page
3. Find the "Telegram Username" field
4. Enter your username **without** the @ symbol
5. Click **"Save Changes"**

**Example:**
- ✅ Correct: `johndoe`
- ❌ Wrong: `@johndoe`

#### 2. Start the Bot

1. Open Telegram on your device
2. Search for `@Onchaineye_bot`
3. Click on the bot in search results
4. Click **"Start"** button at the bottom
5. You'll receive a welcome message

**Welcome Message:**
```
👋 Welcome to Onchaineye!

Your account is now connected to receive real-time alerts.

Features:
🔔 Watchlist transaction alerts
💰 Buy/sell notifications
✅ Payment confirmations

Add wallets to your watchlist to start receiving alerts!
```

#### 3. Verify Connection

1. Add a wallet to your watchlist
2. Wait for the wallet to have a transaction
3. Check Telegram for alert notification
4. If no alert appears, review troubleshooting section

## Bot Features

### Transaction Alerts

**Format:**
```
🟢 BUY ALERT

Wallet: Whale Wallet #1
Network: Ethereum
Token: $USDC
Amount: 100,000 USDC
Value: ~$100,000

View Transaction: [Link]
Time: 2:34 PM, Nov 12, 2025
```

**Alert Types:**
- 🟢 BUY - Token purchases
- 🔴 SELL - Token sales
- 📥 RECEIVE - Incoming transfers
- 📤 SEND - Outgoing transfers

### Payment Notifications

**Premium Approval:**
```
✅ Premium Activated!

Your premium subscription has been approved.

Duration: 30 days
Expires: Dec 12, 2025

Enjoy unlimited access to all features!
```

**Payment Rejection:**
```
❌ Payment Not Approved

Your premium payment could not be verified.

Reason: Incorrect amount or address

Please try again or contact support.
```

### Calendar Notifications

(Coming Soon)
- New token launch alerts
- Launch reminders
- Project updates

## Bot Commands

### Available Commands

**`/start`**
- Initialize bot connection
- Link to your account
- Display welcome message

**`/help`**
- Show available commands
- Get support information
- Link to documentation

**`/status`**
- Check connection status
- View subscription tier
- See alert settings

### Future Commands

(Planned)
- `/pause` - Temporarily disable alerts
- `/resume` - Re-enable alerts
- `/settings` - Configure alert preferences

## Notification Settings

### What Triggers Notifications

**Watchlist Alerts:**
- Any transaction on watched wallets
- Buy/sell activity for tracked tokens
- All incoming/outgoing transfers

**Account Updates:**
- Premium subscription approval
- Premium subscription expiration
- Payment verification results

### Notification Frequency

- **Real-time:** Alerts sent within 30 seconds of transaction
- **No batching:** Each transaction = separate alert
- **No spam protection:** All transactions are reported

### Customization

(Coming Soon)
- Filter by transaction value
- Set minimum alert amounts
- Choose specific transaction types
- Schedule quiet hours

## Privacy & Security

### Data Handling

**What We Store:**
- Your Telegram username
- Your Telegram chat ID
- Alert history (30 days)

**What We Don't Store:**
- Your Telegram password
- Your chat history
- Your phone number
- Your contact list

### Security Measures

- ✅ Encrypted connections (HTTPS/TLS)
- ✅ Chat ID validation
- ✅ Secure token storage
- ✅ No data sharing
- ✅ GDPR compliant

### Account Protection

**Best Practices:**
- ✅ Don't share your chat ID
- ✅ Don't forward bot messages
- ✅ Keep username private
- ✅ Report suspicious activity
- ✅ Review alerts regularly

## Troubleshooting

### Not Receiving Notifications

#### Problem: No alerts arriving

**Checklist:**
1. ✅ Username added to profile (without @)
2. ✅ Started conversation with @Onchaineye_bot
3. ✅ Clicked "Start" button
4. ✅ Haven't blocked the bot
5. ✅ Added wallets to watchlist

**Solutions:**

**Wrong Username:**
```
1. Go to Profile page
2. Update Telegram username
3. Save changes
4. Restart bot with /start
```

**Bot Not Started:**
```
1. Open Telegram
2. Search: @Onchaineye_bot
3. Click "Start"
4. Wait for welcome message
```

**Bot Blocked:**
```
1. Open bot conversation
2. Click "Unblock"
3. Click "Start"
4. Test with new alert
```

### Delayed Notifications

**Normal Delay:**
- Watchlist scans: Every 30 seconds
- Blockchain confirmation: 1-3 minutes
- Total delay: Up to 3-5 minutes

**Excessive Delay:**
- Check network connectivity
- Verify blockchain is synced
- Review admin scan status
- Contact support if > 10 minutes

### Duplicate Notifications

**Should Not Happen:**
- System prevents duplicates by transaction hash
- If occurring, report to admin

**Temporary Workaround:**
- Mark duplicates as read
- Clear alert history

### Bot Not Found

**If search returns no results:**
1. Check spelling: `@Onchaineye_bot`
2. Try direct link: `https://t.me/Onchaineye_bot`
3. Ensure Telegram is updated
4. Try from different device
5. Contact support if persistent

## Technical Details

### Bot Information

**Bot Username:** `@Onchaineye_bot`  
**Bot Name:** Onchaineye  
**Bot Type:** Notification Bot  
**Rate Limits:** Unlimited for users

### API Integration

The bot uses Telegram Bot API:
- **Webhook mode:** For real-time delivery
- **Message format:** HTML
- **Retry logic:** 3 attempts
- **Timeout:** 30 seconds

### Message Format

**HTML Support:**
```html
<b>Bold Text</b>
<i>Italic</i>
<code>Code</code>
<a href="url">Link</a>
```

**Emojis Supported:**
- ✅ ❌ 🟢 🔴 📥 📤
- 💰 🔔 ⚠️ ℹ️
- All standard Unicode emojis

## Webhook Configuration

(Admin Only)

### Setting Up Webhook

```bash
POST /api/telegram/setup

{
  "action": "set",
  "url": "https://onchaineye.online/api/telegram/webhook"
}
```

### Checking Webhook Status

```bash
GET /api/telegram/setup

Response:
{
  "active": true,
  "url": "https://onchaineye.online/api/telegram/webhook",
  "pending_updates": 0
}
```

### Removing Webhook

```bash
POST /api/telegram/setup

{
  "action": "delete"
}
```

## Limitations

### Current Limitations

- No two-way communication (bot only sends messages)
- No inline keyboards or buttons
- No message editing (new message for each alert)
- No file/image attachments

### Rate Limits

**Telegram API Limits:**
- 30 messages per second per bot
- 20 messages per minute per user
- No limit on total messages

**Onchaineye Limits:**
- No artificial limits imposed
- All transaction alerts sent
- No message throttling

## Alternative Integrations

### Coming Soon

**Discord:**
- Server webhooks
- Channel notifications
- Role-based alerts

**Email:**
- Daily digest
- Critical alerts only
- Configurable frequency

**SMS:**
- High-value transactions
- Security alerts
- Emergency notifications

## Support

### Getting Help

**Bot Issues:**
1. Check troubleshooting section
2. Review setup steps
3. Test with /start command
4. Contact support via website

**Missing Alerts:**
1. Verify watchlist is active
2. Check Premium subscription status
3. Ensure wallet has transactions
4. Wait for next scan cycle (30s)

**Connection Problems:**
1. Update Telegram app
2. Re-enter username in profile
3. Restart bot conversation
4. Clear Telegram cache

## Best Practices

### Optimal Setup

✅ **Do:**
- Set up Telegram immediately after registration
- Test with one wallet first
- Keep bot conversation unarchived
- Enable Telegram notifications
- Update username if changed

❌ **Don't:**
- Add username with @ symbol
- Delete bot conversation
- Block or mute the bot
- Share bot messages publicly
- Ignore security alerts

### Alert Management

**Organize Notifications:**
- Pin important alerts
- Archive old conversations
- Use Telegram folders
- Star critical messages

**Response Actions:**
- Click transaction links to verify
- Take trading action if needed
- Mark as handled in app
- Review patterns over time

## Next Steps

- Complete [Telegram Setup](../getting-started.md#set-up-telegram-notifications)
- Configure [Watchlist Alerts](../features/watchlist.md)
- Learn about [Premium Features](../premium/subscription.md)
- Read [Admin Guide](../admin/guide.md) for webhook management
