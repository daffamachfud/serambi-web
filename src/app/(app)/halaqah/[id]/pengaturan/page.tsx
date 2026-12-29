import { Suspense } from 'react'
import Link from 'next/link'
import { io } from 'next/cache'
import { PengaturanHalaqah } from '@/components/halaqah/PengaturanHalaqah'
import {
  GalatLayar,
  KepalaHalaqah,
  MemuatHalaqah,
} from '@/components/halaqah/TampilanHalaqah'
import { EmptyState } from '@/components/ui/EmptyState'
import { wajibProfil } from '@/lib/auth/wajib-profil'
import { bacaPengaturan, GalatHalaqah } from '@/lib/db/halaqah'
import { jamDiZona } from '@/lib/domain/hari-ini'
import { hariAmalan, waktuMaghrib } from '@/lib/domain/maghrib'
import { tanggalDiZona } from '@/lib/domain/waktu'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function IsiPengaturan({ params }: { params: Promise<{ id: string }> }) {
  const profil = await wajibProfil()
  await io()
  const { id } = await params

  let data
  try {
    data = UUID.test(id) ? await bacaPengaturan(id) : null
  } catch (error) {
    if (!(error instanceof GalatHalaqah)) throw error
    return (
      <>
        <KepalaHalaqah
          judul="Pengaturan"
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
          judul="Pengaturan"
          kembali={{ href: '/halaqah', label: 'Halaqah' }}
        />
        <EmptyState
          judul="Khusus host"
          kalimat="Pengaturan hanya bisa diubah oleh host halaqah ini."
        />
        <div className="px-4 text-center">
          <Link href="/halaqah" className="hl text-tint">
            Kembali ke Halaqah
          </Link>
        </div>
      </>
    )
  }

  const sekarang = new Date()
  const lokasi = {
    lat: Number(data.lat),
    lng: Number(data.lng),
    zonaWaktu: data.zonaWaktu,
  }
  const maghrib = waktuMaghrib(lokasi, tanggalDiZona(sekarang, data.zonaWaktu))

  return (
    <>
      <KepalaHalaqah
        judul="Pengaturan"
        kembali={{
          href: `/halaqah/${data.id}`,
          label: data.nama.length <= 14 ? data.nama : 'Halaqah',
        }}
      />
      <PengaturanHalaqah
        data={data}
        jenis={profil.jenis}
        hari={hariAmalan(sekarang, lokasi)}
        maghrib={jamDiZona(maghrib, data.zonaWaktu)}
      />
    </>
  )
}

export default function PengaturanPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<MemuatHalaqah />}>
      <IsiPengaturan params={params} />
    </Suspense>
  )
}
