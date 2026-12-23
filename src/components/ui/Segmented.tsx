'use client'

import { cn } from '@/lib/utils/cn'

type Opsi<T extends string> = {
  nilai: T
  label: string
}

type Props<T extends string> = {
  nilai: T
  opsi: Opsi<T>[]
  onChange: (nilai: T) => void
  label: string
}

export function Segmented<T extends string>({
  nilai,
  opsi,
  onChange,
  label,
}: Props<T>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex rounded-[var(--radius-segmen)] bg-isi p-[2px]"
    >
      {opsi.map((item) => {
        const aktif = item.nilai === nilai
        return (
          <button
            key={item.nilai}
            type="button"
            role="tab"
            aria-selected={aktif}
            onClick={() => onChange(item.nilai)}
            className={cn(
              'min-h-[32px] flex-1 rounded-[7px] px-2 sh',
              aktif ? 'bg-seg text-teks hl' : 'text-sek',
            )}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
