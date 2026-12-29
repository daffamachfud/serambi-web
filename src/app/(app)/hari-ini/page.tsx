import { Suspense } from 'react'
import Link from 'next/link'
import { io } from 'next/cache'
import { CobaLagi } from '@/components/halaqah/CobaLagi'
import { HariIni } from '@/components/halaqah/HariIni'
import { GalatLayar } from '@/components/halaqah/TampilanHalaqah'
import { EmptyState } from '@/components/ui/EmptyState'
import { KeadaanLayar } from '@/components/ui/KeadaanLayar'
import { NavBar } from '@/components/ui/NavBar'
import { TombolProfil } from '@/components/ui/TombolProfil'
import { wajibProfil } from '@/lib/auth/wajib-profil'
import { bacaHalaqahSaya, GalatHalaqah } from '@/lib/db/halaqah'
import {
  bacaCatatanIsian,
  bacaKonteksIsian,
  bacaRentangTerisi,
  GalatIsian,
} from '@/lib/db/isian'
import { pilihHari, rentangData, type DataHariIni } from '@/lib/domain/hari-ini'
import { hijriah } from '@/lib/domain/hijriah'
import { hariAmalan } from '@/lib/domain/maghrib'
import { kunciBulan, kunciPekan } from '@/lib/domain/periode'
import {
  bulanBaruSelesai,
  judulRewind,
  tautanRewind,
} from '@/lib/domain/rewind'
import { tambahHari } from '@/lib/domain/waktu'

type Params = Promise<{
  halaqah?: string | string[]
  hari?: string | string[]
}>

function Kepala({ nama }: { nama?: string }) {
  return (
    <NavBar
      judul="Hari ini"
      kanan={nama ? <TombolProfil nama={nama} /> : undefined}
    />
  )
}

function Gagal({ pesan, nama }: { pesan: string; nama: string }) {
  return (
    <>
      <Kepala nama={nama} />
      <GalatLayar pesan={pesan}>
        <CobaLagi />
      </GalatLayar>
    </>
  )
}

async function IsiHariIni({ searchParams }: { searchParams: Params }) {
  const profil = await wajibProfil()
  const params = await searchParams
  await io()
  const sekarang = new Date()

  async function muat() {
    const semua = await bacaHalaqahSaya()
    const mengisi = semua.filter((h) => h.ikutMengisi)
    if (mengisi.length === 0) {
      return {
        jenis: 'kosong' as const,
        host: semua.some((h) => h.peran === 'host'),
      }
    }
    const dipilih = mengisi.find((h) => h.id === params.halaqah) ?? mengisi[0]!
    const k = await bacaKonteksIsian(dipilih.id)
    if (!k) {
      throw new GalatIsian('Halaqah ini belum bisa dibuka. Coba lagi.')
    }
    const hariIni = hariAmalan(sekarang, k.halaqah)
    const hari = pilihHari(
      params.halaqah && params.halaqah !== dipilih.id ? undefined : params.hari,
      hariIni,
    )
    const { dari, sampai } = rentangData(hari, hariIni, k.halaqah.geserBulan)
    // Strip tujuh hari juga dibuka saat offline, jadi angka pekan dan bulan
    // sebelumnya ikut dimuat.
    const kunci = [
      ...new Set(
        [hari, hariIni, tambahHari(hariIni, -6)].flatMap((x) => [
          kunciPekan(x),
          kunciBulan(hijriah(x, k.halaqah)),
        ]),
      ),
    ]
    const selesai =
      hari === hariIni ? bulanBaruSelesai(hariIni, k.halaqah.geserBulan) : null
    const [catatan, terisi] = await Promise.all([
      bacaCatatanIsian(k, dari, sampai, kunci),
      bacaRentangTerisi(k.halaqah.id, selesai ? [selesai] : []),
    ])
    const rewind =
      selesai && terisi[0]
        ? {
            judul: judulRewind(selesai),
            href: tautanRewind(k.halaqah.id, selesai.kunci, 'hari-ini'),
          }
        : null
    const data: DataHariIni = {
      halaqah: k.halaqah,
      pilihanHalaqah: mengisi.map(({ id, nama }) => ({ id, nama })),
      daftar: k.daftar,
      host: k.host,
      sayaHost: k.sayaHost,
      sebutanSaya: k.sebutanSaya,
      ...catatan,
    }
    return {
      jenis: 'isi' as const,
      data,
      hari,
      hariIni,
      rewind,
      pengguna: k.pengguna,
    }
  }

  let hasil: Awaited<ReturnType<typeof muat>>
  try {
    hasil = await muat()
  } catch (error) {
    if (error instanceof GalatHalaqah || error instanceof GalatIsian) {
      return <Gagal nama={profil.nama} pesan={error.message} />
    }
    throw error
  }

  if (hasil.jenis === 'kosong') {
    const host = hasil.host
    return (
      <>
        <Kepala nama={profil.nama} />
        <EmptyState
          judul={host ? 'Kamu belum ikut mengisi amalan' : 'Belum ada halaqah'}
          kalimat={
            host
              ? 'Kamu bisa memantau amalan anggota lewat halaman Pantau.'
              : 'Masuk lewat tautan yang dibagikan di grup WA, atau cari halaqahmu lalu minta bergabung.'
          }
        />
        <div className="mx-auto w-full max-w-xs px-6">
          <Link
            href={host ? '/pantau' : '/halaqah/cari'}
            className="hl flex min-h-[var(--tinggi-tombol)] items-center justify-center rounded-[var(--radius-tombol)] bg-amber px-4 text-[#14213d]"
          >
            {host ? 'Buka Pantau' : 'Cari halaqah'}
          </Link>
        </div>
      </>
    )
  }

  return (
    <HariIni
      pengguna={hasil.pengguna}
      dataAwal={hasil.data}
      hari={hasil.hari}
      hariIni={hasil.hariIni}
      waktuAwal={sekarang.getTime()}
      namaProfil={profil.nama}
      rewind={hasil.rewind}
    />
  )
}

export default function HariIniPage({
  searchParams,
}: {
  searchParams: Params
}) {
  return (
    <Suspense
      fallback={
        <>
          <Kepala />
          <KeadaanLayar keadaan="memuat" />
        </>
      }
    >
      <IsiHariIni searchParams={searchParams} />
    </Suspense>
  )
}
