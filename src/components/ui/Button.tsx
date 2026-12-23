import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'

type Varian = 'utama' | 'sekunder' | 'bahaya'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  varian?: Varian
  children: ReactNode
}

const gaya: Record<Varian, string> = {
  utama: 'bg-amber text-amber-teks',
  sekunder: 'bg-isi text-teks',
  bahaya: 'bg-transparent text-merah',
}

export function Button({
  varian = 'utama',
  className,
  children,
  type = 'button',
  ...props
}: Props) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-[var(--tinggi-tombol)] w-full items-center justify-center rounded-[var(--radius-tombol)] px-4 hl disabled:opacity-50',
        gaya[varian],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}
