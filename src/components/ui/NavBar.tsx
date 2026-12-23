'use client'

import type { ReactNode } from 'react'
import { CaretLeft } from '@phosphor-icons/react/dist/ssr'
import { cn } from '@/lib/utils/cn'

type Props = {
  judul: string
  kembali?: string
  onKembali?: () => void
  kanan?: ReactNode
  latar?: string
  className?: string
}

export function NavBar({
  judul,
  kembali,
  onKembali,
  kanan,
  latar,
  className,
}: Props) {
  return (
    <header
      className={cn(
        'sticky top-0 z-20 flex h-[var(--tinggi-nav)] items-center px-2',
        className,
      )}
      style={latar ? { background: latar } : undefined}
    >
      <div className="flex min-w-[88px] items-center">
        {kembali ? (
          <button
            type="button"
            onClick={onKembali}
            className="inline-flex min-h-[var(--sentuh)] items-center gap-0.5 px-1 text-tint"
          >
            <CaretLeft size={22} aria-hidden />
            <span className="bd">{kembali}</span>
          </button>
        ) : null}
      </div>
      <h1 className="hl flex-1 truncate text-center">{judul}</h1>
      <div className="flex min-w-[88px] justify-end">{kanan}</div>
    </header>
  )
}
