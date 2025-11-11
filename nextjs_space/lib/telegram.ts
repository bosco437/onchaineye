
/**
 * Telegram Bot Notification Utility
 * Sends notifications to users via Telegram
 */

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_API_BASE = 'https://api.telegram.org';

export interface TelegramNotification {
  username: string; // Telegram username (without @)
  message: string;
  parseMode?: 'Markdown' | 'HTML';
}

/**
 * Get chat ID from Telegram username
 * Note: This requires the user to have started a conversation with the bot first
 */
async function getChatId(username: string): Promise<string | null> {
  try {
    // Remove @ if present
    const cleanUsername = username.startsWith('@') ? username.slice(1) : username;
    
    // Get updates to find the chat ID for this username
    const response = await fetch(
      `${TELEGRAM_API_BASE}/bot${TELEGRAM_BOT_TOKEN}/getUpdates`
    );
    
    if (!response.ok) {
      console.error('Failed to get Telegram updates:', await response.text());
      return null;
    }
    
    const data = await response.json();
    
    if (!data.ok || !data.result) {
      console.error('Invalid Telegram API response:', data);
      return null;
    }
    
    // Find the user's chat ID by matching username
    for (const update of data.result) {
      const message = update.message || update.channel_post;
      if (message?.from?.username?.toLowerCase() === cleanUsername.toLowerCase()) {
        return message.chat.id.toString();
      }
    }
    
    console.log(`Chat ID not found for username: ${cleanUsername}`);
    return null;
  } catch (error) {
    console.error('Error getting chat ID:', error);
    return null;
  }
}

/**
 * Send a message to a Telegram user
 */
export async function sendTelegramMessage(
  notification: TelegramNotification
): Promise<boolean> {
  if (!TELEGRAM_BOT_TOKEN) {
    console.error('TELEGRAM_BOT_TOKEN not configured');
    return false;
  }

  try {
    // Get the chat ID for this username
    const chatId = await getChatId(notification.username);
    
    if (!chatId) {
      console.error(`Could not find chat ID for username: ${notification.username}`);
      console.log('Note: User must start a conversation with the bot first');
      return false;
    }

    // Send the message
    const response = await fetch(
      `${TELEGRAM_API_BASE}/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: notification.message,
          parse_mode: notification.parseMode || 'HTML',
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error('Failed to send Telegram message:', error);
      return false;
    }

    const result = await response.json();
    
    if (!result.ok) {
      console.error('Telegram API error:', result);
      return false;
    }

    console.log(`Telegram notification sent to @${notification.username}`);
    return true;
  } catch (error) {
    console.error('Error sending Telegram message:', error);
    return false;
  }
}

/**
 * Send a notification about a new token launch submission
 */
export async function notifyLaunchSubmission(
  username: string,
  projectName: string,
  launchDate: string
): Promise<boolean> {
  const message = `
🚀 <b>Token Launch Submitted</b>

Your token launch submission has been received!

<b>Project:</b> ${projectName}
<b>Launch Date:</b> ${launchDate}
<b>Status:</b> Pending Admin Approval

You will be notified once your submission is approved.
`;

  return sendTelegramMessage({
    username,
    message,
    parseMode: 'HTML',
  });
}

/**
 * Send a notification about a launch approval
 */
export async function notifyLaunchApproval(
  username: string,
  projectName: string,
  launchDate: string
): Promise<boolean> {
  const message = `
✅ <b>Token Launch Approved!</b>

Your token launch has been approved and is now visible on the calendar!

<b>Project:</b> ${projectName}
<b>Launch Date:</b> ${launchDate}

Good luck with your launch! 🎉
`;

  return sendTelegramMessage({
    username,
    message,
    parseMode: 'HTML',
  });
}

/**
 * Send a notification about a watchlist wallet transaction
 */
export async function notifyWalletTransaction(
  username: string,
  walletName: string,
  walletAddress: string,
  txType: string,
  value: string,
  chain: string,
  txHash: string,
  explorerUrl: string
): Promise<boolean> {
  const message = `
🔔 <b>Wallet Transaction Alert</b>

A transaction was detected on your watchlist!

<b>Wallet:</b> ${walletName || 'Unnamed Wallet'}
<b>Address:</b> <code>${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}</code>
<b>Type:</b> ${txType}
<b>Value:</b> ${value}
<b>Chain:</b> ${chain}

<a href="${explorerUrl}/tx/${txHash}">View Transaction</a>
`;

  return sendTelegramMessage({
    username,
    message,
    parseMode: 'HTML',
  });
}

/**
 * Get bot info to verify token is valid
 */
export async function verifyBotToken(): Promise<boolean> {
  if (!TELEGRAM_BOT_TOKEN) {
    console.error('TELEGRAM_BOT_TOKEN not configured');
    return false;
  }

  try {
    const response = await fetch(
      `${TELEGRAM_API_BASE}/bot${TELEGRAM_BOT_TOKEN}/getMe`
    );

    if (!response.ok) {
      console.error('Failed to verify bot token');
      return false;
    }

    const data = await response.json();
    
    if (data.ok && data.result) {
      console.log('Telegram bot verified:', data.result.username);
      return true;
    }

    return false;
  } catch (error) {
    console.error('Error verifying bot token:', error);
    return false;
  }
}
