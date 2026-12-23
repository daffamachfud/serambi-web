'use client'

import type { ReactNode } from 'react'
import { Button } from './Button'
import { EmptyState } from './EmptyState'

type Props = {
  keadaan: 'memuat' | 'isi' | 'kosong' | 'gagal'
  children?: ReactNode
  kosongJudul?: string
  kosongKalimat?: string
  onCobaLagi?: () => void
}

export function KeadaanLayar({
  keadaan,
  children,
  kosongJudul = 'Belum ada isi',
  kosongKalimat = 'Nanti bagian ini terisi setelah kamu mulai.',
  onCobaLagi,
}: Props) {
  if (keadaan === 'memuat') {
    return (
      <div className="flex flex-col gap-3 px-4 py-6" aria-busy="true">
        <div className="h-8 w-40 rounded-lg bg-isi" />
        <div className="h-24 rounded-[var(--radius-kartu)] bg-isi" />
        <div className="h-24 rounded-[var(--radius-kartu)] bg-isi" />
      </div>
    )
  }

  if (keadaan === 'kosong') {
    return <EmptyState judul={kosongJudul} kalimat={kosongKalimat} />
  }

  if (keadaan === 'gagal') {
    return (
      <div className="flex flex-col items-center gap-4 px-6 py-10 text-center">
        <p className="co text-sek">Halaman ini gagal dimuat.</p>
        {onCobaLagi ? (
          <div className="w-full max-w-xs">
            <Button varian="sekunder" onClick={onCobaLagi}>
              Coba lagi
            </Button>
          </div>
        ) : null}
      </div>
    )
  }

  return <>{children}</>
}
