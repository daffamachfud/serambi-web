'use client'

import { useRef } from 'react'
import { cn } from '@/lib/utils/cn'

type Props = {
  nilai: string
  salah?: boolean
  onUbah: (nilai: string) => void
}

export function KolomKode({ nilai, salah = false, onUbah }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const angka = nilai.replace(/\D/g, '').slice(0, 6)

  return (
    <div className="relative px-4 pt-6">
      <input
        ref={inputRef}
        aria-label="Kode"
        autoComplete="one-time-code"
        autoFocus
        inputMode="numeric"
        maxLength={6}
        name="kode"
        value={angka}
        onChange={(event) =>
          onUbah(event.target.value.replace(/\D/g, '').slice(0, 6))
        }
        className="absolute inset-0 z-10 cursor-text bg-transparent text-transparent caret-transparent outline-none"
      />
      <div
        aria-hidden
        className={cn(
          'flex justify-center gap-2',
          salah && 'animate-[getar_0.35s_ease-in-out]',
        )}
      >
        {Array.from({ length: 6 }, (_, i) => {
          const aktif = !salah && i === angka.length
          return (
            <span
              key={i}
              className={cn(
                't2 flex h-14 w-[46px] items-center justify-center rounded-[10px] bg-kartu',
                salah && 'shadow-[inset_0_0_0_2px_var(--merah)]',
                aktif && 'shadow-[inset_0_0_0_2px_var(--tint)]',
              )}
            >
              {angka[i] ?? ''}
            </span>
          )
        })}
      </div>
    </div>
  )
}
