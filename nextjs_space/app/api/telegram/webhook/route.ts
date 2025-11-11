
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_API_BASE = 'https://api.telegram.org';

/**
 * Send a message via Telegram
 */
async function sendMessage(chatId: number, text: string, parseMode: string = 'HTML') {
  try {
    const response = await fetch(
      `${TELEGRAM_API_BASE}/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: parseMode,
        }),
      }
    );

    return response.ok;
  } catch (error) {
    console.error('Error sending Telegram message:', error);
    return false;
  }
}

/**
 * Handle incoming Telegram webhook updates
 */
export async function POST(request: NextRequest) {
  try {
    const update = await request.json();
    
    // Log the update for debugging
    console.log('Telegram webhook update:', JSON.stringify(update, null, 2));

    // Handle message updates
    if (update.message) {
      const message = update.message;
      const chatId = message.chat.id;
      const username = message.from?.username;
      const text = message.text || '';

      // Handle /start command
      if (text.startsWith('/start')) {
        const welcomeMessage = `
🎉 <b>Welcome to Onchaineye!</b>

I'm your blockchain analytics assistant. I'll send you real-time notifications for:

✅ <b>Token Launch Submissions</b> - Get notified when your submissions are approved
🔔 <b>Wallet Transactions</b> - Track activity on your watchlist wallets
📊 <b>Important Updates</b> - Stay informed about your account

<b>Getting Started:</b>
1. Go to your profile on Onchaineye
2. Add your Telegram username: <code>${username || 'your_username'}</code>
3. Save your profile

Once connected, you'll receive notifications instantly!

Need help? Contact us at support@onchaineye.com
`;

        await sendMessage(chatId, welcomeMessage, 'HTML');
        
        // If username exists, try to update user's telegramChatId in database
        if (username) {
          try {
            await prisma.user.updateMany({
              where: {
                telegramUsername: username,
              },
              data: {
                telegramChatId: chatId.toString(),
              },
            });
            
            console.log(`Updated chat ID for user @${username}: ${chatId}`);
          } catch (dbError) {
            console.error('Error updating user chat ID:', dbError);
          }
        }
      }
      
      // Handle other messages
      else {
        const helpMessage = `
ℹ️ <b>Available Commands:</b>

/start - Show welcome message
/help - Show this help message

To connect your account, add your Telegram username <code>${username || 'your_username'}</code> in your Onchaineye profile settings.
`;
        await sendMessage(chatId, helpMessage, 'HTML');
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error handling Telegram webhook:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Verify webhook is accessible
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'Telegram webhook endpoint is active',
  });
}
