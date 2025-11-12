import { prisma } from './lib/db';

async function fixSolanaAddress() {
  try {
    // Find ALL Solana watchlist entries
    const entries = await prisma.watchlist.findMany({
      where: {
        chain: 'SOLANA'
      }
    });
    
    console.log(`Found ${entries.length} Solana entries`);
    
    for (const entry of entries) {
      console.log('\nProcessing:', entry.address);
      
      // Check if address is lowercase
      if (entry.address === entry.address.toLowerCase() && entry.address !== entry.address) {
        console.log('⚠️  Address is all lowercase, needs fixing');
      } else if (entry.address.toLowerCase().startsWith('9phcwkw1pf7k2tkcc')) {
        console.log('✅ Found the target wallet, fixing case...');
        
        // Delete old entry
        await prisma.watchlist.delete({ where: { id: entry.id } });
        
        // Create with correct case
        await prisma.watchlist.create({
          data: {
            userId: entry.userId,
            address: '9phCwKW1pf7K2TkccXPrN1uBp3pFjjprw3Fpqh34s63t',
            chain: 'SOLANA',
            type: entry.type,
            name: entry.name,
            symbol: entry.symbol,
            alertsEnabled: entry.alertsEnabled,
            lastChecked: null,
          }
        });
        
        console.log('✅ Fixed! New address: 9phCwKW1pf7K2TkccXPrN1uBp3pFjjprw3Fpqh34s63t');
      } else {
        console.log('Address case looks correct:', entry.address);
      }
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixSolanaAddress();
