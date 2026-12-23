'use client'

import { cn } from '@/lib/utils/cn'

type Props = {
  aktif: boolean
  onChange: (aktif: boolean) => void
  label: string
  disabled?: boolean
}

export function Switch({ aktif, onChange, label, disabled }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={aktif}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!aktif)}
      className={cn(
        'relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors',
        aktif ? 'bg-ok' : 'bg-isi2',
      )}
    >
      <span
        className={cn(
          'absolute top-[2px] left-[2px] h-[27px] w-[27px] rounded-full bg-kartu shadow-sm transition-transform',
          aktif && 'translate-x-[20px]',
        )}
      />
    </button>
  )
}
