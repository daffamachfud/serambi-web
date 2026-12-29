'use client'

import { Check } from '@phosphor-icons/react'

export function Pilihan({
  judul,
  subjudul,
  aktif,
  pilih,
}: {
  judul: string
  subjudul?: string
  aktif: boolean
  pilih: () => void
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={aktif}
      onClick={pilih}
      className="flex min-h-[var(--sentuh)] w-full items-center gap-3 border-b border-garis px-4 py-2 text-left last:border-b-0"
    >
      <span className="min-w-0 flex-1">
        <span className="bd block">{judul}</span>
        {subjudul ? (
          <span className="fn block text-sek">{subjudul}</span>
        ) : null}
      </span>
      {aktif ? <Check size={20} className="text-tint" aria-hidden /> : null}
    </button>
  )
}
