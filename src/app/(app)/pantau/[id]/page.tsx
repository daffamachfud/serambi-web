import { Suspense } from 'react'
import Link from 'next/link'
import { io } from 'next/cache'
import { UserPlus } from '@phosphor-icons/react/dist/ssr'
import { CobaLagi } from '@/components/halaqah/CobaLagi'
import { RekapHalaqah } from '@/components/halaqah/RekapHalaqah'
import {
  GalatLayar,
  KepalaHalaqah,
  MemuatHalaqah,
} from '@/components/halaqah/TampilanHalaqah'
import { EmptyState } from '@/components/ui/EmptyState'
import { Group } from '@/components/ui/Group'
import { Row } from '@/components/ui/Row'
import { wajibProfil } from '@/lib/auth/wajib-profil'
import { bacaRekap, GalatHalaqah } from '@/lib/db/halaqah'
import { tanggalPendek } from '@/lib/domain/hari-ini'
import { hijriah, labelHijriah, namaBulan } from '@/lib/domain/hijriah'
import { hariAmalan } from '@/lib/domain/maghrib'
import { kunciPekan } from '@/lib/domain/periode'
import { rekapHalaqah } from '@/lib/domain/rekap'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const kembali = { href: '/pantau', label: 'Pantau' }

async function IsiRekap({ params }: { params: Promise<{ id: string }> }) {
  await wajibProfil()
  await io()
  const { id } = await params
  const sekarang = new Date()

  let data
  try {
    data = UUID.test(id) ? await bacaRekap(id, sekarang) : null
  } catch (error) {
    if (!(error instanceof GalatHalaqah)) throw error
    return (
      <>
        <KepalaHalaqah judul="Rekap" kembali={kembali} />
        <GalatLayar pesan={error.message}>
          <CobaLagi />
        </GalatLayar>
      </>
    )
  }

  if (!data) {
    return (
      <>
        <KepalaHalaqah judul="Rekap" kembali={kembali} />
        <EmptyState
          judul="Khusus host"
          kalimat="Rekap hanya bisa dilihat oleh host halaqah ini."
        />
      </>
    )
  }

  const hari = hariAmalan(sekarang, data)
  const kini = hijriah(hari, data)
  const senin = kunciPekan(hari)

  return (
    <>
      <KepalaHalaqah judul={data.nama} kembali={kembali} />
      <div className="flex flex-col gap-5 px-4 pt-2 pb-6">
        {data.permintaan > 0 ? (
          <Group>
            <Row
              href={`/halaqah/${data.id}`}
              judul={`${data.permintaan} permintaan bergabung`}
              subjudul="Terima atau tolak di halaman halaqah"
              kiri={<UserPlus size={24} className="text-tint" aria-hidden />}
              chevron
            />
          </Group>
        ) : null}
        {data.orang.length > 0 ? (
          <RekapHalaqah
            id={data.id}
            nama={data.nama}
            rekap={{
              hari: rekapHalaqah(data, hari, 'hari'),
              pekan: rekapHalaqah(data, hari, 'pekan'),
              bulan: rekapHalaqah(data, hari, 'bulan'),
            }}
            keterangan={{
              hari: labelHijriah(kini),
              pekan:
                senin === hari
                  ? `Pekan ini baru mulai, ${tanggalPendek(hari)}`
                  : `${tanggalPendek(senin)} sampai ${tanggalPendek(hari)}`,
              bulan: `${namaBulan(kini.bulan)} ${kini.tahun}, sampai hari ini`,
            }}
          />
        ) : (
          <>
            <EmptyState
              judul="Belum ada anggota"
              kalimat="Rekap muncul setelah ada anggota yang mengisi yaumiyyah."
            />
            <div className="text-center">
              <Link href={`/halaqah/${data.id}`} className="hl text-tint">
                Undang anggota
              </Link>
            </div>
          </>
        )}
      </div>
    </>
  )
}

export default function RekapPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<MemuatHalaqah />}>
      <IsiRekap params={params} />
    </Suspense>
  )
}
