'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { CaretRight } from '@phosphor-icons/react/dist/ssr'
import { cn } from '@/lib/utils/cn'

type Props = {
  judul: string
  subjudul?: string
  nilai?: string
  kiri?: ReactNode
  kanan?: ReactNode
  chevron?: boolean
  bahaya?: boolean
  sorot?: boolean
  // Subjudul merah untuk hal yang perlu diperhatikan.
  peringatan?: boolean
  href?: string
  onClick?: () => void
}

export function Row({
  judul,
  subjudul,
  nilai,
  kiri,
  kanan,
  chevron,
  bahaya,
  sorot,
  peringatan,
  href,
  onClick,
}: Props) {
  const isi = (
    <>
      {kiri ? <div className="shrink-0">{kiri}</div> : null}
      <div className="min-w-0 flex-1">
        <div
          className={cn(
            'bd truncate',
            bahaya ? 'text-merah' : sorot ? 'text-tint' : 'text-teks',
          )}
        >
          {judul}
        </div>
        {subjudul ? (
          <div className={cn('fn', peringatan ? 'text-merah' : 'text-sek')}>
            {subjudul}
          </div>
        ) : null}
      </div>
      {nilai ? <div className="sh text-sek">{nilai}</div> : null}
      {kanan}
      {chevron ? (
        <CaretRight size={18} className="text-ter" aria-hidden />
      ) : null}
    </>
  )

  const kelas =
    'flex min-h-[var(--sentuh)] w-full items-center gap-3 border-b border-garis px-4 py-2 text-left last:border-b-0'

  if (href) {
    return (
      <Link href={href} className={kelas}>
        {isi}
      </Link>
    )
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={kelas}>
        {isi}
      </button>
    )
  }

  return <div className={kelas}>{isi}</div>
}
