'use client'

type Props = {
  nilai: number
  onChange: (nilai: number) => void
  min?: number
  max?: number
  label: string
}

export function Stepper({ nilai, onChange, min = 0, max = 99, label }: Props) {
  return (
    <div className="inline-flex items-center gap-3" aria-label={label}>
      <button
        type="button"
        aria-label={`Kurangi ${label}`}
        disabled={nilai <= min}
        onClick={() => onChange(Math.max(min, nilai - 1))}
        className="flex h-[var(--sentuh)] w-[var(--sentuh)] items-center justify-center rounded-full bg-isi text-teks disabled:opacity-40"
      >
        <span className="t3 leading-none">−</span>
      </button>
      <span className="hl min-w-8 text-center">{nilai}</span>
      <button
        type="button"
        aria-label={`Tambah ${label}`}
        disabled={nilai >= max}
        onClick={() => onChange(Math.min(max, nilai + 1))}
        className="flex h-[var(--sentuh)] w-[var(--sentuh)] items-center justify-center rounded-full bg-isi text-teks disabled:opacity-40"
      >
        <span className="t3 leading-none">+</span>
      </button>
    </div>
  )
}
