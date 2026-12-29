import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Hanken_Grotesk, Source_Serif_4 } from 'next/font/google'
import { PendaftarSw } from '@/components/offline/PendaftarSw'
import { TemaProvider } from '@/components/tema/TemaProvider'
import { skripTema } from '@/components/tema/skripTema'
import { ToastProvider } from '@/components/ui/Toast'
import './globals.css'

const hanken = Hanken_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-hanken',
})

const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-source-serif',
})

export const metadata: Metadata = {
  title: 'Serambi',
  description: 'Halaqah yaumiyyah dengan kalender Hijriah',
  appleWebApp: { capable: true, title: 'Serambi', statusBarStyle: 'default' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#BCD4E4',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${hanken.variable} ${sourceSerif.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: skripTema }} />
      </head>
      <body className="min-h-full bg-bg text-teks">
        <TemaProvider>
          <ToastProvider>{children}</ToastProvider>
          <PendaftarSw />
        </TemaProvider>
      </body>
    </html>
  )
}
