import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { SessionProvider } from 'next-auth/react'
import { Toaster } from '@/components/ui/toaster'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SportMeet — Encuentra tu quedada deportiva',
  description: 'Red social deportiva local. Crea y únete a quedadas por deporte y ubicación.',
  keywords: ['deportes', 'quedadas', 'fútbol', 'pádel', 'running', 'social'],
  openGraph: {
    title: 'SportMeet',
    description: 'Encuentra jugadores cerca de ti. Chat en tiempo real.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="dark" suppressHydrationWarning>
      <body className={inter.className}>
        <SessionProvider>
          {children}
          <Toaster />
        </SessionProvider>
      </body>
    </html>
  )
}
