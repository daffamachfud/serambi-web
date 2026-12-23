'use client'

import { useEffect, type ReactNode } from 'react'

type Props = {
  terbuka: boolean
  judul: string
  onTutup: () => void
  aksi?: string
  onAksi?: () => void
  children: ReactNode
}

export function Sheet({
  terbuka,
  judul,
  onTutup,
  aksi,
  onAksi,
  children,
}: Props) {
  useEffect(() => {
    if (!terbuka) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onTutup()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [terbuka, onTutup])

  if (!terbuka) return null

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center">
      <button
        type="button"
        aria-label="Tutup lembar"
        className="absolute inset-0 bg-teks/30"
        onClick={onTutup}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-judul"
        className="relative z-10 flex max-h-[88dvh] w-full max-w-lg flex-col rounded-t-[var(--radius-sheet)] bg-bg"
      >
        <div className="flex items-center justify-between px-4 py-3">
          <button type="button" onClick={onTutup} className="bd text-tint">
            Batal
          </button>
          <h2 id="sheet-judul" className="hl">
            {judul}
          </h2>
          {aksi ? (
            <button type="button" onClick={onAksi} className="hl text-tint">
              {aksi}
            </button>
          ) : (
            <span className="w-12" />
          )}
        </div>
        <div className="overflow-y-auto px-4 pb-8">{children}</div>
      </div>
    </div>
  )
}
