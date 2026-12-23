import { Suspense } from 'react'
import { bacaProfil } from '@/lib/auth/profil'
import { EmptyState } from './EmptyState'
import { NavBar } from './NavBar'
import { TombolProfil } from './TombolProfil'

type Props = {
  judul: string
  kalimat: string
  besar?: boolean
}

async function KepalaLayar({
  judul,
  besar,
}: {
  judul: string
  besar?: boolean
}) {
  const profil = await bacaProfil()
  const nama = profil?.nama || profil?.namaAwal || 'Profil'
  const tombol = <TombolProfil nama={nama} />

  if (besar) {
    return (
      <>
        <div className="flex h-[var(--tinggi-nav)] items-center justify-end px-2">
          {tombol}
        </div>
        <h1 className="lt px-4">{judul}</h1>
      </>
    )
  }

  return <NavBar judul={judul} kanan={tombol} />
}

export function KerangkaLayar({ judul, kalimat, besar }: Props) {
  return (
    <>
      <Suspense
        fallback={
          besar ? (
            <>
              <div className="h-[var(--tinggi-nav)]" />
              <h1 className="lt px-4">{judul}</h1>
            </>
          ) : (
            <NavBar judul={judul} />
          )
        }
      >
        <KepalaLayar judul={judul} besar={besar} />
      </Suspense>
      <EmptyState judul={judul} kalimat={kalimat} />
    </>
  )
}
