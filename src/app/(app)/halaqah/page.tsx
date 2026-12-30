import { Suspense } from 'react'
import { MagnifyingGlass } from '@phosphor-icons/react/dist/ssr'
import { BuatHalaqah } from '@/components/halaqah/BuatHalaqah'
import {
  BarisHalaqah,
  GalatLayar,
  KepalaHalaqah,
  MemuatHalaqah,
} from '@/components/halaqah/TampilanHalaqah'
import { EmptyState } from '@/components/ui/EmptyState'
import { Group } from '@/components/ui/Group'
import { Row } from '@/components/ui/Row'
import { wajibProfil } from '@/lib/auth/wajib-profil'
import {
  bacaHalaqahSaya,
  bacaPermintaanSaya,
  GalatHalaqah,
} from '@/lib/db/halaqah'
import type { RingkasHalaqah } from '@/lib/domain/halaqah'

function keterangan(h: RingkasHalaqah) {
  const bagian: string[] = []
  if (h.peran === 'host') {
    bagian.push(`Kamu ${h.sebutan || 'host'}`)
    if (h.ikutMengisi) bagian.push('ikut mengisi')
  }
  bagian.push(`${h.jumlahAnggota ?? 0} anggota`)
  if (h.jadwal) bagian.push(h.jadwal)
  return bagian.join(', ')
}

async function IsiHalaqah({
  searchParams,
}: {
  searchParams: Promise<{ baru?: string | string[] }>
}) {
  const profil = await wajibProfil()
  const params = await searchParams
  let data: [RingkasHalaqah[], RingkasHalaqah[]]
  try {
    data = await Promise.all([bacaHalaqahSaya(), bacaPermintaanSaya()])
  } catch (error) {
    if (error instanceof GalatHalaqah) {
      return <GalatLayar pesan={error.message} />
    }
    throw error
  }
  const [saya, permintaan] = data
  const pegang = saya.filter((h) => h.peran === 'host')
  const ikut = saya.filter((h) => h.peran !== 'host')

  return (
    <div className="flex flex-col gap-5 px-4 pt-4 pb-6">
      {saya.length === 0 && permintaan.length === 0 ? (
        <EmptyState
          judul="Belum ada halaqah"
          kalimat="Cari halaqahmu, minta tautan dari murabbi, atau buka halaqah baru."
        />
      ) : null}

      {pegang.length > 0 ? (
        <Group judul="Halaqah yang kamu pegang">
          {pegang.map((h) => (
            <BarisHalaqah
              key={h.id}
              h={h}
              subjudul={keterangan(h)}
              nilai={
                (h.jumlahPermintaan ?? 0) > 0
                  ? `${h.jumlahPermintaan} menunggu`
                  : undefined
              }
            />
          ))}
        </Group>
      ) : null}

      {ikut.length > 0 ? (
        <Group
          judul={pegang.length > 0 ? 'Halaqah yang kamu ikuti' : undefined}
        >
          {ikut.map((h) => (
            <BarisHalaqah key={h.id} h={h} subjudul={keterangan(h)} />
          ))}
        </Group>
      ) : null}

      {permintaan.length > 0 ? (
        <Group judul="Permintaan">
          {permintaan.map((h) => (
            <BarisHalaqah
              key={h.id}
              h={h}
              subjudul="Menunggu persetujuan host"
              nilai="Menunggu"
            />
          ))}
        </Group>
      ) : null}

      <Group catatan="Halaqah tertutup bisa dicari lalu minta bergabung. Halaqah tersembunyi hanya bisa dimasuki lewat tautan.">
        <Row
          href="/halaqah/cari"
          judul="Cari halaqah"
          sorot
          kiri={<MagnifyingGlass size={24} className="text-tint" aria-hidden />}
          chevron
        />
      </Group>

      <BuatHalaqah
        key={params.baru === '1' ? 'baru' : 'daftar'}
        jenis={profil.jenis}
        sumber={pegang.map(({ id, nama }) => ({ id, nama }))}
        awalTerbuka={params.baru === '1'}
      />
    </div>
  )
}

export default function HalaqahPage({
  searchParams,
}: {
  searchParams: Promise<{ baru?: string | string[] }>
}) {
  return (
    <>
      <KepalaHalaqah judul="Halaqah" />
      <Suspense fallback={<MemuatHalaqah />}>
        <IsiHalaqah searchParams={searchParams} />
      </Suspense>
    </>
  )
}
