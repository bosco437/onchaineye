
# 🔗 Onchaineye

<div align="center">

![Onchaineye](https://img.shields.io/badge/Version-2.0-blue)
![License](https://img.shields.io/badge/License-MIT-green)
![Next.js](https://img.shields.io/badge/Next.js-14.2-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue)
![Blockchain](https://img.shields.io/badge/Multi--Chain-EVM%20%2B%20Solana-purple)

**A Professional Blockchain Analytics Platform for Multi-Chain Token Analysis, Wallet Tracking & Smart Contract Auditing**

[Live Demo](https://onchaineye.online) · [Documentation](./docs) · [Report Bug](https://github.com/yourusername/onchaineye/issues)

</div>

---

## 📖 Overview

**Onchaineye** is a comprehensive blockchain analytics platform designed for traders, investors, and blockchain enthusiasts. It provides powerful tools to analyze tokens, track wallets, audit smart contracts, and monitor new token launches across **7 blockchains** (Ethereum, BNB Chain, Base, Polygon, Optimism, Arbitrum, and Solana).

### 🎯 Key Features

| Feature | Description |
|---------|-------------|
| **🔍 Token Analyzer** | Analyze token metrics, holder distribution, liquidity, and risk factors |
| **💼 Wallet Tracker** | Track wallet balances, token holdings, and transaction history in real-time |
| **🛡️ Smart Contract Audit** | Verify and audit smart contracts for security vulnerabilities and risks |
| **📊 Bubble Maps** | Visualize token holder distribution with interactive bubble charts |
| **📅 Token Launch Calendar** | Discover upcoming token launches with community submissions |
| **⚡ Real-time Watchlist** | Monitor wallet transactions with instant Telegram notifications |
| **👤 User Authentication** | Secure email/password authentication with role-based access control |
| **💎 Premium Subscriptions** | Tiered access system with 2-hour free trial and manual payment verification |

---

## 🌐 Supported Blockchains

<div align="center">

| Chain | Network Type | Support Level |
|-------|--------------|---------------|
| **Ethereum** | EVM | ✅ Full Support |
| **BNB Smart Chain** | EVM | ✅ Full Support |
| **Base** | EVM L2 | ✅ Full Support |
| **Polygon** | EVM | ✅ Full Support |
| **Optimism** | EVM L2 | ✅ Full Support |
| **Arbitrum** | EVM L2 | ✅ Full Support |
| **Solana** | Non-EVM | ✅ Full Support |

</div>

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and **Yarn**
- **PostgreSQL** database
- **API Keys**:
  - Alchemy API Key (for EVM chains)
  - Helius API Key (for Solana)
  - Telegram Bot Token (for notifications)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/onchaineye.git
   cd onchaineye/nextjs_space
   ```

2. **Install dependencies**
   ```bash
   yarn install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the `nextjs_space` directory:
   ```env
   # Database
   DATABASE_URL="postgresql://user:password@localhost:5432/onchaineye"
   
   # NextAuth
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-here"
   
   # Blockchain APIs
   ALCHEMY_API_KEY="your-alchemy-key"
   HELIUS_API_KEY="your-helius-key"
   
   # Telegram Bot
   TELEGRAM_BOT_TOKEN="your-bot-token"
   
   # AWS S3 (for file storage)
   AWS_BUCKET_NAME="your-bucket-name"
   AWS_FOLDER_PREFIX="onchaineye/"
   ```

4. **Set up the database**
   ```bash
   yarn prisma generate
   yarn prisma db push
   yarn prisma db seed
   ```

5. **Run the development server**
   ```bash
   yarn dev
   ```

6. **Open** [http://localhost:3000](http://localhost:3000) in your browser

> **Note**: After seeding the database, check your terminal output for the admin account credentials, or create a new admin user through the signup process and manually update the role in the database.

---

## 📚 Documentation

Comprehensive documentation is available in the [`/docs`](./docs) directory:

- **[Getting Started Guide](./docs/getting-started.md)** - Setup and installation
- **[Features Overview](./docs/features/overview.md)** - Detailed feature documentation
- **[Token Analyzer Guide](./docs/features/token-analyzer.md)** - How to use the analyzer
- **[Wallet Tracker Guide](./docs/features/wallet-tracker.md)** - Track wallets and transactions
- **[Watchlist Guide](./docs/features/watchlist.md)** - Set up transaction alerts
- **[Premium Subscription](./docs/premium/subscription.md)** - Subscription tiers and pricing
- **[Telegram Integration](./docs/integrations/telegram.md)** - Bot setup and notifications
- **[Admin Guide](./docs/admin/guide.md)** - Admin panel and moderation
- **[API Reference](./docs/api/overview.md)** - API endpoints and usage

---

## 💎 Premium Subscription System

Onchaineye features a two-tier access system:

### Free Features (Always Available)
- ✅ Token Analyzer
- ✅ Smart Contract Audit Viewer

### Premium Features (Requires Subscription)
- 🔒 Wallet Tracker
- 🔒 Token Launch Calendar
- 🔒 Watchlist with Telegram Alerts

### Free Trial
- **All users** get a **2-hour free trial** upon registration
- Full access to all premium features during the trial
- Automatic cleanup of watchlist items after trial expires

### Payment Process
1. Send **0.02 BNB** to: `0xeACb3D7b1782E6eBc25E048C6BAFbbDEf4972955`
2. Submit your transaction hash on the Premium page
3. Admin verifies the payment
4. Receive instant Telegram notification
5. Access granted for **30 days**

---

## 🏗️ Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Shadcn/ui** - Component library
- **React Query** - Data fetching and caching

### Backend
- **Next.js API Routes** - Serverless functions
- **NextAuth.js** - Authentication
- **Prisma** - Database ORM
- **PostgreSQL** - Database

### Blockchain Integration
- **Alchemy SDK** - EVM chain APIs
- **Helius API** - Solana data
- **Web3.js** - Blockchain interactions

### External Services
- **Telegram Bot API** - Real-time notifications
- **AWS S3** - Cloud storage (optional)

---

## 📸 Screenshots

### Landing Page
![Landing Page](./docs/screenshots/landing.png)

### Token Analyzer
![Token Analyzer](./docs/screenshots/analyzer.png)

### Wallet Tracker
![Wallet Tracker](./docs/screenshots/wallet.png)

### Bubble Maps
![Bubble Maps](./docs/screenshots/bubble-maps.png)

### Premium Subscription
![Premium Page](./docs/screenshots/premium.png)

---

## 🔐 Security Features

- **Secure Authentication** - NextAuth.js with bcrypt password hashing
- **Role-Based Access Control** - Admin and user roles
- **API Key Protection** - Environment variables for sensitive data
- **Transaction Verification** - Blockchain-based payment validation
- **SQL Injection Protection** - Prisma ORM with parameterized queries
- **XSS Prevention** - React's built-in sanitization

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Onchaineye Team**

- Website: [onchaineye.online](https://onchaineye.online)
- Telegram Bot: [@Onchaineye_bot](https://t.me/Onchaineye_bot)

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React Framework
- [Alchemy](https://www.alchemy.com/) - Blockchain API platform
- [Helius](https://www.helius.dev/) - Solana infrastructure
- [Shadcn/ui](https://ui.shadcn.com/) - Component library
- [Telegram](https://core.telegram.org/bots/api) - Bot platform

---

<div align="center">

**⭐ Star this repository if you find it helpful!**

Made with ❤️ by the Onchaineye Team

</div>
