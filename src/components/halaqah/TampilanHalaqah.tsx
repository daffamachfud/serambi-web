import { Suspense, type ReactNode } from 'react'
import Link from 'next/link'
import { CaretLeft, LockSimple } from '@phosphor-icons/react/dist/ssr'
import { EmptyState } from '@/components/ui/EmptyState'
import { EmblemHalaqah, warnaPalet } from './EmblemHalaqah'
import { TombolProfil } from '@/components/ui/TombolProfil'
import { bacaProfil } from '@/lib/auth/profil'

async function ProfilNavbar() {
  const profil = await bacaProfil()
  return <TombolProfil nama={profil?.nama || profil?.namaAwal || 'Profil'} />
}

export function KepalaHalaqah({
  judul,
  kembali,
}: {
  judul: string
  kembali?: { href: string; label: string }
}) {
  if (kembali) {
    return (
      <header className="flex h-[var(--tinggi-nav)] items-center bg-bg px-2">
        <div className="flex min-w-[88px] flex-1 items-center">
          <Link
            href={kembali.href}
            className="inline-flex min-h-[var(--sentuh)] items-center gap-0.5 px-1 text-tint"
          >
            <CaretLeft size={22} aria-hidden />
            <span className="bd">{kembali.label}</span>
          </Link>
        </div>
        <h1 className="hl truncate text-center">{judul}</h1>
        <div className="min-w-[88px] flex-1" />
      </header>
    )
  }
  return (
    <>
      <div className="flex h-[var(--tinggi-nav)] items-center justify-end px-2">
        <Suspense fallback={null}>
          <ProfilNavbar />
        </Suspense>
      </div>
      <h1 className="lt px-4">{judul}</h1>
    </>
  )
}

export function PapanHalaqah({
  nama,
  palet,
  tampil,
  lokasi,
  judul,
  subjudul,
  kembali,
}: {
  nama: string
  palet: string
  tampil: string
  lokasi: string
  judul?: string
  subjudul?: string
  kembali?: { href: string; label: string }
}) {
  const p = warnaPalet(palet)
  return (
    <section
      className="relative px-4 pb-7"
      style={{ background: p.d, color: 'var(--palet-teks)' }}
    >
      {kembali ? (
        <Link
          href={kembali.href}
          className="inline-flex min-h-[var(--tinggi-nav)] items-center gap-0.5 bd"
        >
          <CaretLeft size={22} aria-hidden />
          {kembali.label}
        </Link>
      ) : (
        <div className="h-4" />
      )}
      <div className="mt-2 flex items-center gap-3">
        <EmblemHalaqah nama={nama} palet={palet} ukuran={52} terbalik />
        <div className="min-w-0">
          <p className="sh flex items-center gap-1 font-semibold">
            {judul ? nama : `Komunitas, ${tampil}`}
            {!judul && tampil !== 'publik' ? (
              <LockSimple size={15} weight="fill" aria-hidden />
            ) : null}
          </p>
          {lokasi ? (
            <p className="sh" style={{ color: p.l }}>
              {lokasi}
            </p>
          ) : null}
        </div>
      </div>
      <h1 className="lt mt-3 mb-1 break-words">{judul ?? nama}</h1>
      {subjudul ? (
        <p className="sh" style={{ color: p.l }}>
          {subjudul}
        </p>
      ) : null}
      <span
        aria-hidden
        className="absolute right-0 bottom-0 left-0 h-[10px]"
        style={{ background: p.m }}
      />
    </section>
  )
}

export function GalatLayar({
  pesan,
  children,
}: {
  pesan: string
  children?: ReactNode
}) {
  return (
    <div role="alert">
      <EmptyState judul="Belum bisa dibuka" kalimat={pesan} />
      {children}
    </div>
  )
}

export function MemuatHalaqah() {
  return (
    <p role="status" className="co px-4 py-6 text-sek">
      Memuat halaqah.
    </p>
  )
}

export { BarisHalaqah, EmblemHalaqah } from './EmblemHalaqah'
