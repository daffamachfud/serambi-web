import { Suspense } from 'react'
import Link from 'next/link'
import { io } from 'next/cache'
import { KelolaAmalan } from '@/components/halaqah/KelolaAmalan'
import {
  GalatLayar,
  KepalaHalaqah,
  MemuatHalaqah,
} from '@/components/halaqah/TampilanHalaqah'
import { EmptyState } from '@/components/ui/EmptyState'
import { pustakaUntuk } from '@/data/contoh-untuk'
import { wajibProfil } from '@/lib/auth/wajib-profil'
import { bacaKelolaAmalan } from '@/lib/db/amalan'
import { GalatHalaqah } from '@/lib/db/halaqah'
import { daftarAktif } from '@/lib/domain/daftar'
import { hijriah } from '@/lib/domain/hijriah'
import { hariAmalan } from '@/lib/domain/maghrib'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function IsiAmalan({ params }: { params: Promise<{ id: string }> }) {
  await wajibProfil()
  await io()
  const { id } = await params
  const sah = UUID.test(id)

  let data
  try {
    data = sah ? await bacaKelolaAmalan(id) : null
  } catch (error) {
    if (!(error instanceof GalatHalaqah)) throw error
    return (
      <>
        <KepalaHalaqah
          judul="Amalan"
          kembali={{ href: `/halaqah/${id}`, label: 'Halaqah' }}
        />
        <GalatLayar pesan={error.message} />
      </>
    )
  }

  if (!data) {
    return (
      <>
        <KepalaHalaqah
          judul="Amalan"
          kembali={{ href: '/halaqah', label: 'Halaqah' }}
        />
        <EmptyState
          judul="Khusus host"
          kalimat="Daftar amalan hanya bisa diatur oleh host halaqah ini."
        />
        <div className="px-4 text-center">
          <Link href="/halaqah" className="hl text-tint">
            Kembali ke Halaqah
          </Link>
        </div>
      </>
    )
  }

  const hari = hariAmalan(new Date(), {
    lat: Number(data.lat),
    lng: Number(data.lng),
    zonaWaktu: data.zonaWaktu,
  })
  const { bulan } = hijriah(hari, data)

  return (
    <>
      <KepalaHalaqah
        judul="Amalan"
        kembali={{
          href: `/halaqah/${data.id}`,
          label: data.nama.length <= 14 ? data.nama : 'Halaqah',
        }}
      />
      <KelolaAmalan
        halaqahId={data.id}
        daftar={data.daftar}
        aktifId={daftarAktif(data.daftar, bulan).id}
        bulanIni={bulan}
        pustaka={pustakaUntuk(data.untuk)}
      />
    </>
  )
}

export default function AmalanPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<MemuatHalaqah />}>
      <IsiAmalan params={params} />
    </Suspense>
  )
}
