import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'StoreBuilder - Create Your E-commerce Store',
    template: '%s | StoreBuilder',
  },
  description: 'Build your e-commerce store in minutes. Easy product management, secure payments, and powerful analytics.',
  keywords: ['ecommerce', 'online store', 'shopify alternative', 'store builder'],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
