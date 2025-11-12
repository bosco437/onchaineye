import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import TopBar from '@/components/layout/top-bar'
import { Toaster } from 'sonner'

const inter = Inter({ subsets: ['latin'] })

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000'),
  title: {
    default: 'Onchaineye - Blockchain Analytics Platform',
    template: '%s | Onchaineye',
  },
  description: 'Advanced blockchain analytics platform for token analysis, wallet tracking, smart contract audits, and launch calendar. Track DeFi projects across Ethereum, Base, and more.',
  keywords: ['blockchain', 'analytics', 'DeFi', 'token analysis', 'wallet tracker', 'smart contract audit', 'crypto'],
  authors: [{ name: 'Onchaineye Team' }],
  creator: 'Onchaineye',
  publisher: 'Onchaineye',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    title: 'Onchaineye - Blockchain Analytics Platform',
    description: 'Advanced blockchain analytics platform for token analysis, wallet tracking, smart contract audits, and launch calendar.',
    siteName: 'Onchaineye',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Onchaineye - Blockchain Analytics Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Onchaineye - Blockchain Analytics Platform',
    description: 'Advanced blockchain analytics platform for token analysis, wallet tracking, smart contract audits, and launch calendar.',
    images: ['/og-image.png'],
    creator: '@onchaineye',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'google-verification-code',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no, viewport-fit=cover, shrink-to-fit=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body className={inter.className}>
        <Providers>
          <div className="flex min-h-screen flex-col">
            <TopBar />
            <main className="flex-1">
              {children}
            </main>
          </div>
          <Toaster richColors position="top-right" />
        </Providers>
      </body>
    </html>
  )
}