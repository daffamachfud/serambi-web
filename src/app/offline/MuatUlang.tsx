'use client'

export function MuatUlang() {
  return (
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="hl min-h-[var(--tinggi-tombol)] text-tint"
    >
      Coba lagi
    </button>
  )
}
