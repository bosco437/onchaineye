
import { PrismaClient, UserRole, LaunchStatus } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create test users
  const hashedPassword = await bcrypt.hash('johndoe123', 12)
  const adminHashedPassword = await bcrypt.hash('admin123456', 12)

  // Create regular test user (required by system)
  const testUser = await prisma.user.upsert({
    where: { email: 'john@doe.com' },
    update: {},
    create: {
      email: 'john@doe.com',
      name: 'John Doe',
      password: hashedPassword,
      role: UserRole.USER,
    },
  })

  // Create admin user
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@onchaineye.com' },
    update: {},
    create: {
      email: 'admin@onchaineye.com',
      name: 'Admin User',
      password: adminHashedPassword,
      role: UserRole.ADMIN,
    },
  })

  // Create additional demo user
  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@onchaineye.com' },
    update: {},
    create: {
      email: 'demo@onchaineye.com',
      name: 'Demo User',
      password: await bcrypt.hash('demo123', 12),
      role: UserRole.USER,
    },
  })

  console.log('✅ Created users:', { testUser: testUser.email, admin: adminUser.email, demo: demoUser.email })

  // Initialize platform stats
  await prisma.platformStats.upsert({
    where: { id: 'main-stats' },
    update: {},
    create: {
      id: 'main-stats',
      totalUsers: 3,
      totalTokensAnalyzed: 156,
      totalAudits: 89,
      totalLaunches: 24,
    },
  })

  // Create some demo watchlist items for the test user
  await prisma.watchlist.createMany({
    data: [
      {
        userId: testUser.id,
        type: 'TOKEN',
        address: '0xA0b86a33E6441cCfDb314a9b3c6D1b8e8b8D5f8f',
        chain: 'ETHEREUM',
        name: 'Ethereum Token',
        symbol: 'ETH',
      },
      {
        userId: testUser.id,
        type: 'WALLET',
        address: '0x742d35Cc9Db064ecc3fd7F0b9a5b6C72EaB8C9B2',
        chain: 'ETHEREUM',
        name: 'Vitalik Wallet',
      },
      {
        userId: testUser.id,
        type: 'TOKEN',
        address: '0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb',
        chain: 'BASE',
        name: 'Base Token',
        symbol: 'BASE',
      },
    ],
    skipDuplicates: true,
  })

  // Create some demo token launches
  const now = new Date()
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

  await prisma.tokenLaunch.createMany({
    data: [
      {
        submittedBy: demoUser.id,
        status: LaunchStatus.APPROVED,
        projectName: 'DeFi Innovate',
        twitterUrl: 'https://twitter.com/defiinnovate',
        telegramUrl: 'https://t.me/defiinnovate',
        launchDate: tomorrow,
        chain: 'ETHEREUM',
        paymentTxHash: '5YNmS1R9nNSCDzb5Z7mwJTHPLe6HWfJ4J9zW9Xz3QrGE9Tq',
        paymentVerified: true,
        contractAddress: '0x1234567890123456789012345678901234567890',
        ticker: 'DEFI',
        approvedBy: adminUser.id,
        approvedAt: now,
      },
      {
        submittedBy: testUser.id,
        status: LaunchStatus.PENDING,
        projectName: 'Base Chain Gaming',
        twitterUrl: 'https://twitter.com/basegaming',
        telegramUrl: 'https://t.me/basegaming',
        launchDate: nextWeek,
        chain: 'BASE',
        paymentTxHash: '3XkL8P5mKvNzRtGy6HdJwT9Lb5McFr2Px7qD4Ys8NrTv',
        paymentVerified: true,
      },
      {
        submittedBy: demoUser.id,
        status: LaunchStatus.APPROVED,
        projectName: 'Green Energy Coin',
        twitterUrl: 'https://twitter.com/greenenergycoin',
        telegramUrl: 'https://t.me/greenenergycoin',
        launchDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        chain: 'ARBITRUM',
        paymentTxHash: '2TkV9W7qRbPzXy4MnLpJw5Dt6FyHr8Qx3Gs2Nt7VkRy',
        paymentVerified: true,
        contractAddress: '0x9876543210987654321098765432109876543210',
        ticker: 'GEC',
        approvedBy: adminUser.id,
        approvedAt: now,
      },
    ],
    skipDuplicates: true,
  })

  // Create some demo audit reports
  await prisma.auditReport.create({
    data: {
      userId: testUser.id,
      contractAddress: '0xA0b86a33E6441cCfDb314a9b3c6D1b8e8b8D5f8f',
      chain: 'ETHEREUM',
      tokenName: 'Ethereum Token',
      tokenSymbol: 'ETH',
      isVerified: true,
      ownershipStatus: 'RENOUNCED',
      contractAge: 45,
      riskLevel: 'LOW',
      securityScore: 92,
      healthScore: 95,
      hasMintFunction: false,
      hasBlacklistFunction: false,
      hasPauseFunction: false,
      hasHoneypotRisk: false,
      hasHiddenFees: false,
      aiSummary: 'This contract shows excellent security practices with ownership renounced and no dangerous functions detected. The contract is verified and has been deployed for over a month, indicating stability.',
      findings: JSON.stringify([
        { type: 'success', message: 'Contract ownership has been renounced', severity: 'info' },
        { type: 'success', message: 'No mint function detected', severity: 'info' },
        { type: 'success', message: 'No blacklist mechanism found', severity: 'info' },
        { type: 'success', message: 'Contract is verified on blockchain explorer', severity: 'info' },
        { type: 'warning', message: 'Contract age is relatively new (45 days)', severity: 'low' }
      ]),
    },
  })

  console.log('✅ Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
