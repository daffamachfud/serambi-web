'use client'

import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  terpilih?: boolean
  children: ReactNode
}

export function Chip({
  terpilih = false,
  className,
  children,
  ...props
}: Props) {
  return (
    <button
      type="button"
      aria-pressed={terpilih}
      className={cn(
        'inline-flex h-[var(--tinggi-chip)] min-w-[var(--sentuh)] items-center justify-center rounded-[var(--radius-chip)] px-3 sh',
        terpilih ? 'bg-teks text-bg' : 'bg-isi text-teks',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
