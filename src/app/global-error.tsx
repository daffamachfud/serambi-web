'use client'

import * as Sentry from '@sentry/nextjs'
import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <html lang="id">
      <body
        style={{
          margin: 0,
          minHeight: '100dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f5f1e8',
          color: '#14213d',
          fontFamily: 'system-ui, sans-serif',
          textAlign: 'center',
          padding: 24,
        }}
      >
        <div>
          <h1 style={{ fontSize: 22, margin: '0 0 8px' }}>
            Halaman belum bisa dibuka
          </h1>
          <p style={{ margin: '0 0 20px', color: '#55617a', lineHeight: 1.5 }}>
            Coba muat ulang. Kalau masih gagal, tutup lalu buka lagi.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              minHeight: 44,
              padding: '0 20px',
              border: 0,
              borderRadius: 20,
              background: '#f0a33a',
              color: '#14213d',
              fontWeight: 600,
            }}
          >
            Coba lagi
          </button>
        </div>
      </body>
    </html>
  )
}
