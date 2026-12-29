'use client'

export const kelasKolom =
  'min-w-0 flex-1 bg-transparent text-right bd text-teks outline-none placeholder:text-ter'

export function Kolom({
  label,
  nilai,
  ubah,
  contoh,
  maks,
  wajib,
  angka,
}: {
  label: string
  nilai: string
  ubah: (nilai: string) => void
  contoh?: string
  maks: number
  wajib?: boolean
  angka?: boolean
}) {
  return (
    <label className="flex min-h-[52px] items-center gap-3 border-b border-garis px-4 py-2 last:border-b-0">
      <span className="bd shrink-0">{label}</span>
      <input
        className={kelasKolom}
        value={nilai}
        onChange={(e) => ubah(e.target.value)}
        placeholder={contoh}
        maxLength={maks}
        inputMode={angka ? 'decimal' : undefined}
        required={wajib}
        minLength={wajib ? 2 : undefined}
      />
    </label>
  )
}
