
# Admin Guide

This guide covers administrative features and responsibilities for Onchaineye platform administrators.

## Admin Access

### Requirements
- Admin role assigned in the database
- Authenticated admin account
- Access to the Profile page

### Admin Account Setup

Admin accounts are created during database seeding. To access the admin account:
1. Check your server logs after running `yarn prisma db seed` for the generated credentials
2. Or create a new user and manually update the `role` field to `ADMIN` in the database

> ⚠️ **Security Notice:** Always use strong, unique passwords for admin accounts and never commit credentials to version control.

## Admin Dashboard

Admins have access to additional features on the **Profile** page:

### 1. Premium Payment Management
- View pending payment submissions
- Verify BNB transactions
- Approve or reject payments
- Send Telegram notifications

### 2. Calendar Moderation
- Approve token launch submissions
- Reject spam or invalid listings
- Delete inappropriate content
- Verify payment transactions

### 3. Watchlist Management
- Manually trigger watchlist checks
- Monitor system health
- View scan results

## Premium Payment Verification

### Workflow

1. **User Submits Payment**
   - User sends 0.02 BNB to payment address
   - User submits transaction hash
   - Payment status: "Pending"

2. **Admin Reviews**
   - Navigate to Profile page
   - View "Pending Premium Payments" section
   - Review user email and transaction hash
   - Click transaction hash to view on BSCScan

3. **Automatic Verification**
   When you click **"Approve"**, the system automatically:
   - Verifies transaction on BNB Smart Chain
   - Checks transaction status (must be successful)
   - Validates recipient address (must match payment address)
   - Confirms amount (0.02 BNB ± 1% tolerance)
   - Checks if hash was used before (prevents reuse)

4. **Approval**
   If verification passes:
   - User gets premium access for 30 days
   - `isPremium` set to `true`
   - `premiumExpiresAt` set to 30 days from now
   - Telegram notification sent to user
   - Payment hash cleared from pending

5. **Rejection**
   If you click **"Reject"**:
   - Pending payment cleared
   - User can submit a new payment
   - Telegram notification sent with rejection notice
   - Payment hash can be reused

### Verification Checklist

Before approving manually, verify:
- ✅ Transaction exists on BSCScan
- ✅ Transaction was successful
- ✅ Sent to: `0xeACb3D7b1782E6eBc25E048C6BAFbbDEf4972955`
- ✅ Amount: 0.02 BNB (±1%)
- ✅ User email looks legitimate
- ✅ Not a duplicate request

### Common Rejection Reasons

- ❌ Wrong payment amount
- ❌ Sent to wrong address
- ❌ Transaction failed
- ❌ Transaction hash already used
- ❌ Suspicious activity
- ❌ Fake/invalid transaction hash

## Calendar Moderation

### Approving Token Launches

1. **View Submissions**
   - Navigate to Calendar page
   - View "Pending Approval" tab
   - Review project details

2. **Verify Payment**
   - Click "View on BSCScan" link
   - Verify 0.01 BNB payment
   - Check transaction status

3. **Review Project**
   - Check project name and symbol
   - Verify website and social links
   - Review description for spam/scams
   - Confirm launch date is reasonable

4. **Take Action**
   - Click **"Approve"** to publish the listing
   - Click **"Reject"** to deny the submission
   - Listings appear in "Upcoming" or "Launched" tabs when approved

### Deleting Listings

To remove an approved listing:
1. Find the listing in the calendar
2. Click the delete button (trash icon)
3. Confirm deletion
4. Listing is permanently removed

### Moderation Guidelines

**Approve if:**
- ✅ Payment verified (0.01 BNB)
- ✅ Project looks legitimate
- ✅ Links are working
- ✅ Description is clear and professional
- ✅ No obvious scam indicators

**Reject if:**
- ❌ No payment or wrong amount
- ❌ Obvious scam/rug pull
- ❌ Duplicate submission
- ❌ Spam or inappropriate content
- ❌ Broken links
- ❌ Misleading information

## Watchlist Management

### Manual Watchlist Check

Trigger a manual scan of all user watchlists:

1. Go to **Profile** page
2. Scroll to "Admin Controls"
3. Click **"Trigger Watchlist Check"**
4. Wait for results

### What Happens During Check

The system:
1. Scans all active watchlists
2. Checks for new transactions
3. Creates alerts for new activity
4. Sends Telegram notifications
5. Returns scan summary

### Scan Results

The result shows:
- Number of wallets checked
- Number of new alerts created
- Any errors encountered
- Timestamp of scan

### Best Practices

- Run manual scans during testing
- Check logs for errors
- Monitor system performance
- Don't run scans too frequently (30-second intervals are automatic)

## User Management

### Granting Admin Access

To make a user an admin:

```sql
UPDATE "User" 
SET role = 'ADMIN' 
WHERE email = 'user@example.com';
```

Execute this SQL query directly in your database.

### Removing Admin Access

To revoke admin privileges:

```sql
UPDATE "User" 
SET role = 'USER' 
WHERE email = 'admin@example.com';
```

### Viewing User List

Use Prisma Studio or database queries to view all users:

```bash
cd nextjs_space
npx prisma studio
```

## Monitoring & Maintenance

### Health Checks

Regularly verify:
- Premium payment processing is working
- Telegram notifications are being sent
- Watchlist checks are running
- API endpoints are responsive
- Database is accessible

### Performance Monitoring

Watch for:
- Slow payment verification
- Failed Telegram messages
- Watchlist check errors
- High API error rates

### Database Maintenance

Periodic tasks:
- Review expired premium subscriptions
- Clean up old transaction alerts
- Archive old calendar listings
- Backup database regularly

## Troubleshooting

### Payment Approval Fails

If automatic verification fails:
1. Check Alchemy API key is valid
2. Verify BNB Smart Chain RPC is accessible
3. Review transaction hash format (must start with 0x)
4. Check database connection
5. Review application logs

### Telegram Notifications Not Sending

Check:
1. Bot token is valid (`TELEGRAM_BOT_TOKEN`)
2. User has started chat with @Onchaineye_bot
3. Telegram username is correct in user profile
4. Bot has not been blocked by user

### Watchlist Check Errors

Possible causes:
1. Blockchain API rate limits
2. Invalid wallet addresses
3. Network connectivity issues
4. Database connection problems

### Calendar Moderation Issues

If listings aren't appearing:
1. Verify payment was successful
2. Check database for listing
3. Ensure listing wasn't deleted
4. Refresh the page

## Security Best Practices

### Account Security
- ✅ Use strong admin passwords
- ✅ Don't share admin credentials
- ✅ Log out when not in use
- ✅ Monitor admin activity logs

### Payment Verification
- ✅ Always verify transactions on BSCScan
- ✅ Check for suspicious patterns
- ✅ Don't approve without verification
- ✅ Report suspicious activity

### Data Protection
- ✅ Keep database credentials secure
- ✅ Don't expose API keys
- ✅ Use environment variables
- ✅ Regular security audits

## Support & Escalation

### When to Escalate

Contact technical support for:
- System-wide outages
- Database corruption
- Security incidents
- API key compromises
- Critical bugs

### Providing Information

When reporting issues, include:
- Detailed error messages
- Steps to reproduce
- User email (if applicable)
- Transaction hash (if applicable)
- Timestamp of occurrence

## Next Steps

- Review [Payment Verification Guide](payments.md)
- Learn about [Calendar Moderation](calendar.md)
- Explore [API Documentation](../api/overview.md)
- Read [Technical Architecture](../technical/architecture.md)
