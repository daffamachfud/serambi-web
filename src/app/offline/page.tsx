import type { Metadata } from 'next'
import { MuatUlang } from './MuatUlang'

export const metadata: Metadata = { title: 'Offline' }

export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center gap-3 bg-bg px-6 text-center">
      <h1 className="t2">Kamu sedang offline</h1>
      <p className="co text-sek">
        Halaman ini butuh sinyal. Kalau Hari ini pernah dibuka di perangkat ini,
        kamu tetap bisa mengisi.
      </p>
      <div className="mt-3 flex w-full max-w-xs flex-col gap-2">
        {/* Muat penuh supaya service worker memberi halaman yang tersimpan. */}
        <a
          href="/hari-ini"
          className="hl flex min-h-[var(--tinggi-tombol)] items-center justify-center rounded-[var(--radius-tombol)] bg-amber px-4 text-amber-teks"
        >
          Buka Hari ini
        </a>
        <MuatUlang />
      </div>
    </main>
  )
}
