import { PrismaClient } from '@prisma/client';
import * as dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function fixAdminRole() {
  try {
    // Update both accounts to ADMIN
    const emails = ['meglobal78@gmail.com', 'aboscodennis1@gmail.com'];
    
    for (const email of emails) {
      const updated = await prisma.user.update({
        where: { email },
        data: { role: 'ADMIN' },
      });
      console.log(`Updated ${email} to ADMIN role`);
    }
    
    console.log('\n✅ All accounts updated successfully!');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixAdminRole();
