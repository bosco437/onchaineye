import { prisma } from './lib/db';

async function checkWatchlist() {
  try {
    const watchlists = await prisma.watchlist.findMany({
      where: {
        type: 'WALLET'
      },
      include: {
        user: {
          select: {
            email: true,
            telegramUsername: true,
            telegramChatId: true
          }
        }
      }
    });
    
    console.log('=== WATCHLIST ENTRIES ===');
    console.log(JSON.stringify(watchlists, null, 2));
    
    // Check for Solana address specifically
    const solanaWatchlist = watchlists.filter(w => 
      w.address === '9phCwKW1pf7K2TkccXPrN1uBp3pFjjprw3Fpqh34s63t'
    );
    
    console.log('\n=== SOLANA WALLET WATCHLIST ===');
    console.log(JSON.stringify(solanaWatchlist, null, 2));
    
    // Check recent alerts
    const alerts = await prisma.transactionAlert.findMany({
      where: {
        chain: 'SOLANA'
      },
      orderBy: {
        timestamp: 'desc'
      },
      take: 5
    });
    
    console.log('\n=== RECENT SOLANA ALERTS ===');
    console.log(JSON.stringify(alerts, null, 2));
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkWatchlist();
