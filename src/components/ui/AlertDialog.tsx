'use client'

type Props = {
  terbuka: boolean
  judul: string
  pesan: string
  batal?: string
  aksi: string
  bahaya?: boolean
  onBatal: () => void
  onAksi: () => void
}

export function AlertDialog({
  terbuka,
  judul,
  pesan,
  batal = 'Batal',
  aksi,
  bahaya,
  onBatal,
  onAksi,
}: Props) {
  if (!terbuka) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-8">
      <button
        type="button"
        aria-label="Tutup"
        className="absolute inset-0 bg-teks/30"
        onClick={onBatal}
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="alert-judul"
        className="relative z-10 w-full max-w-xs overflow-hidden rounded-[14px] bg-kartu text-center"
      >
        <div className="px-4 pt-5 pb-4">
          <h2 id="alert-judul" className="hl">
            {judul}
          </h2>
          <p className="fn mt-1 text-sek">{pesan}</p>
        </div>
        <div className="grid grid-cols-2 border-t border-garis">
          <button
            type="button"
            onClick={onBatal}
            className="min-h-[var(--sentuh)] border-r border-garis bd text-tint"
          >
            {batal}
          </button>
          <button
            type="button"
            onClick={onAksi}
            className={`min-h-[var(--sentuh)] hl ${bahaya ? 'text-merah' : 'text-tint'}`}
          >
            {aksi}
          </button>
        </div>
      </div>
    </div>
  )
}
