import { Suspense } from 'react'
import { io } from 'next/cache'
import { CobaLagi } from '@/components/halaqah/CobaLagi'
import { RewindStory } from '@/components/halaqah/RewindStory'
import { GalatLayar, KepalaHalaqah } from '@/components/halaqah/TampilanHalaqah'
import { EmptyState } from '@/components/ui/EmptyState'
import { KeadaanLayar } from '@/components/ui/KeadaanLayar'
import { wajibProfil } from '@/lib/auth/wajib-profil'
import { GalatHalaqah } from '@/lib/db/halaqah'
import { bacaCatatanIsian, GalatIsian } from '@/lib/db/isian'
import { bacaKonteksRaport } from '@/lib/db/raport'
import { tautanHariIni } from '@/lib/domain/hari-ini'
import { namaBulan } from '@/lib/domain/hijriah'
import { hariRaport, rentangHari, tautanRaport } from '@/lib/domain/raport'
import { halamanRewind, judulRewind, warnaRewind } from '@/lib/domain/rewind'

type Props = {
  params: Promise<{ bulan: string }>
  searchParams: Promise<{
    halaqah?: string | string[]
    asal?: string | string[]
  }>
}

const kembali = { href: '/raport', label: 'Raport' }

async function IsiRewind({ params, searchParams }: Props) {
  await wajibProfil()
  const [{ bulan: kunci }, { halaqah, asal }] = await Promise.all([
    params,
    searchParams,
  ])
  await io()
  const sekarang = new Date()

  async function muat() {
    const r = await bacaKonteksRaport(halaqah, sekarang)
    const ke = r?.bulan.findIndex((b) => b.kunci === kunci) ?? -1
    if (!r || ke < 0) return { bulan: null, berjalan: false, halaman: null }
    const bulan = r.bulan[ke]!
    if (ke === 0) return { bulan, berjalan: true, halaman: null }
    const lalu = r.bulan[ke + 1]
    const data = {
      ...r.k,
      ...(await bacaCatatanIsian(r.k, (lalu ?? bulan).awal, bulan.akhir, [])),
      hariIni: r.hariIni,
    }
    const hari = (b: typeof bulan) =>
      hariRaport(data, rentangHari(b.awal, b.akhir))
    return {
      bulan,
      berjalan: false,
      halaqahId: r.dipilih.id,
      halaman: halamanRewind({
        halaqah: r.dipilih.nama,
        bulan,
        hari: hari(bulan),
        lalu,
        hariLalu: lalu ? hari(lalu) : [],
      }),
    }
  }

  let hasil: Awaited<ReturnType<typeof muat>>
  try {
    hasil = await muat()
  } catch (error) {
    if (error instanceof GalatHalaqah || error instanceof GalatIsian) {
      return (
        <>
          <KepalaHalaqah judul="Rewind" kembali={kembali} />
          <GalatLayar pesan={error.message}>
            <CobaLagi />
          </GalatLayar>
        </>
      )
    }
    throw error
  }

  const { bulan, halaman, halaqahId, berjalan } = hasil
  if (!bulan || !halaman || !halaqahId) {
    return (
      <>
        <KepalaHalaqah judul="Rewind" kembali={kembali} />
        <EmptyState
          judul={berjalan ? 'Rewind belum terbit' : 'Belum ada rewind'}
          kalimat={
            berjalan && bulan
              ? `Rewind ${namaBulan(bulan.bulan)} terbit saat maghrib di hari terakhir.`
              : 'Tidak ada catatan yang bisa dirangkum di bulan ini.'
          }
        />
      </>
    )
  }

  return (
    <RewindStory
      judul={judulRewind(bulan)}
      berkas={`rewind-${bulan.kunci}`}
      halaman={halaman}
      warna={warnaRewind(bulan.bulan)}
      tutup={
        asal === 'hari-ini'
          ? tautanHariIni(halaqahId)
          : tautanRaport(halaqahId, 'bulan', bulan.kunci)
      }
    />
  )
}

export default function RewindPage(props: Props) {
  return (
    <Suspense fallback={<KeadaanLayar keadaan="memuat" />}>
      <IsiRewind {...props} />
    </Suspense>
  )
}
