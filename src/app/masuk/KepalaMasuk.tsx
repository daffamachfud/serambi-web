'use client'

import { CaretLeft } from '@phosphor-icons/react'

type Props = {
  kiri: string
  langkah: string
  onKiri: () => void
}

export function KepalaMasuk({ kiri, langkah, onKiri }: Props) {
  return (
    <header className="sticky top-0 z-20 flex h-[var(--tinggi-nav)] items-center px-2">
      <div className="flex min-w-[88px] items-center">
        <button
          type="button"
          onClick={onKiri}
          className="inline-flex min-h-[var(--sentuh)] items-center gap-0.5 px-1 text-tint"
        >
          {kiri === 'Batal' || kiri === 'Keluar' ? null : (
            <CaretLeft size={22} aria-hidden />
          )}
          <span className="bd">{kiri}</span>
        </button>
      </div>
      <p className="hl flex-1 truncate text-center">{langkah}</p>
      <div className="min-w-[88px]" />
    </header>
  )
}
