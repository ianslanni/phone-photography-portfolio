import type { Metadata } from 'next'
import { Sora, DM_Sans } from 'next/font/google'
import { Providers } from '@/components/Providers'
import './globals.css'

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'iPhone 12 Mini Photography — Ian Silva lanni',
    template: '%s — Ian Silva lanni',
  },
  description:
    'An experimental photography portfolio. Smartphone photos transformed into immersive experiences.',
  openGraph: {
    type: 'website',
    siteName: 'Ian Silva Lanni Photography Portfolio',
  },
  twitter: {
    card: 'summary_large_image',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sora.variable} ${dmSans.variable}`}
    >
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
