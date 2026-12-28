import { Suspense } from 'react'
import Link from 'next/link'
import { io } from 'next/cache'
import { CobaLagi } from '@/components/halaqah/CobaLagi'
import {
  RaportBulan,
  RaportHari,
  RaportPekan,
  RaportTahun,
} from '@/components/halaqah/IsiRaport'
import { GalatLayar, KepalaHalaqah } from '@/components/halaqah/TampilanHalaqah'
import { EmptyState } from '@/components/ui/EmptyState'
import { KeadaanLayar } from '@/components/ui/KeadaanLayar'
import { SegmenTautan } from '@/components/ui/SegmenTautan'
import { wajibProfil } from '@/lib/auth/wajib-profil'
import { bacaHalaqahSaya, GalatHalaqah } from '@/lib/db/halaqah'
import {
  bacaCatatanIsian,
  bacaIsianPertama,
  bacaKonteksIsian,
  GalatIsian,
} from '@/lib/db/isian'
import { hariAmalan } from '@/lib/domain/maghrib'
import {
  batasRaport,
  bulanRaport,
  pilihPekan,
  pilihTampilan,
  tautanRaport,
  type DataRaport,
} from '@/lib/domain/raport'
import { mulaiIkut } from '@/lib/domain/rekap'
import { tambahHari } from '@/lib/domain/waktu'
import { cn } from '@/lib/utils/cn'

type Params = Promise<{
  halaqah?: string | string[]
  tampil?: string | string[]
  periode?: string | string[]
}>

function Kosong({
  judul,
  kalimat,
  href,
  aksi,
}: {
  judul: string
  kalimat: string
  href: string
  aksi: string
}) {
  return (
    <>
      <EmptyState judul={judul} kalimat={kalimat} />
      <div className="mx-auto w-full max-w-xs px-6">
        <Link
          href={href}
          className="hl flex min-h-[var(--tinggi-tombol)] items-center justify-center rounded-[var(--radius-tombol)] bg-amber px-4 text-amber-teks"
        >
          {aksi}
        </Link>
      </div>
    </>
  )
}

async function IsiRaport({ searchParams }: { searchParams: Params }) {
  await wajibProfil()
  const params = await searchParams
  await io()
  const sekarang = new Date()
  const tampil = pilihTampilan(params.tampil)

  async function muat() {
    const mengisi = (await bacaHalaqahSaya()).filter((h) => h.ikutMengisi)
    const dipilih = mengisi.find((h) => h.id === params.halaqah) ?? mengisi[0]
    if (!dipilih) return null
    const [k, pertama] = await Promise.all([
      bacaKonteksIsian(dipilih.id),
      bacaIsianPertama(dipilih.id),
    ])
    if (!k) throw new GalatIsian('Raport belum bisa dibuka. Coba lagi.')

    const { geserBulan } = k.halaqah
    const hariIni = hariAmalan(sekarang, k.halaqah)
    const batas = batasRaport(hariIni, pertama, mulaiIkut(k, k.halaqah))
    const bulan = bulanRaport(hariIni, batas, geserBulan)
    const senin = pilihPekan(params.periode, hariIni, batas)
    const ke = Math.max(
      0,
      bulan.findIndex((b) => b.kunci === params.periode),
    )
    const tahun =
      bulan.find((b) => String(b.tahun) === params.periode)?.tahun ??
      bulan[0]!.tahun

    const setahun = bulan.filter((b) => b.tahun === tahun)
    const [dari, sampai] = {
      hari: [tambahHari(hariIni, -9), hariIni],
      pekan: [senin, tambahHari(senin, 6)],
      bulan: [(bulan[ke + 1] ?? bulan[ke]!).awal, bulan[ke]!.akhir],
      tahun: [setahun.at(-1)!.awal, setahun[0]!.akhir],
    }[tampil] as [string, string]
    const catatan = pertama
      ? await bacaCatatanIsian(
          k,
          dari,
          sampai < hariIni ? sampai : hariIni,
          tampil === 'pekan'
            ? [senin]
            : tampil === 'bulan'
              ? [bulan[ke]!.kunci]
              : [],
        )
      : null
    const data: DataRaport | null = catatan && {
      halaqah: k.halaqah,
      daftar: k.daftar,
      bergabungPada: k.bergabungPada,
      hariIni,
      ...catatan,
    }
    return { mengisi, dipilih, data, batas, bulan, senin, ke, tahun }
  }

  let hasil: Awaited<ReturnType<typeof muat>>
  try {
    hasil = await muat()
  } catch (error) {
    if (error instanceof GalatHalaqah || error instanceof GalatIsian) {
      return (
        <GalatLayar pesan={error.message}>
          <CobaLagi />
        </GalatLayar>
      )
    }
    throw error
  }

  if (!hasil) {
    return (
      <Kosong
        judul="Belum ada raport"
        kalimat="Raport muncul setelah kamu masuk halaqah dan mulai mengisi."
        href="/halaqah/cari"
        aksi="Cari halaqah"
      />
    )
  }

  const { mengisi, dipilih, data, batas, bulan, senin, ke, tahun } = hasil
  const pekan = (n: number) =>
    pilihPekan(tambahHari(senin, n * 7), data?.hariIni ?? senin, batas)
  const pekanLalu = pekan(-1)
  const pekanDepan = pekan(1)

  return (
    <div className="flex flex-col gap-5 px-4 pt-3 pb-6">
      {mengisi.length > 1 ? (
        <nav aria-label="Pilih halaqah" className="flex flex-wrap gap-2">
          {mengisi.map((h) => (
            <Link
              key={h.id}
              href={tautanRaport(h.id, tampil)}
              aria-current={h.id === dipilih.id ? 'page' : undefined}
              className={cn(
                'sh inline-flex min-h-[var(--tinggi-chip)] items-center rounded-[var(--radius-chip)] px-3',
                h.id === dipilih.id ? 'bg-teks text-bg' : 'bg-isi text-teks',
              )}
            >
              {h.nama}
            </Link>
          ))}
        </nav>
      ) : null}

      {!data ? (
        <Kosong
          judul="Belum ada catatan"
          kalimat="Raport muncul setelah kamu mulai mengisi."
          href={`/hari-ini?halaqah=${dipilih.id}`}
          aksi="Isi hari ini"
        />
      ) : (
        <>
          <SegmenTautan
            label="Rentang raport"
            opsi={(
              [
                ['hari', 'Hari'],
                ['pekan', 'Pekan'],
                ['bulan', 'Bulan'],
                ['tahun', 'Tahun'],
              ] as const
            ).map(([nilai, label]) => ({
              label,
              href: tautanRaport(dipilih.id, nilai),
              aktif: nilai === tampil,
            }))}
          />
          {tampil === 'hari' ? <RaportHari data={data} batas={batas} /> : null}
          {tampil === 'pekan' ? (
            <RaportPekan
              data={data}
              senin={senin}
              sebelum={pekanLalu < senin ? pekanLalu : null}
              sesudah={pekanDepan > senin ? pekanDepan : null}
            />
          ) : null}
          {tampil === 'bulan' ? (
            <RaportBulan
              data={data}
              bulan={bulan[ke]!}
              lalu={bulan[ke + 1]}
              sesudah={bulan[ke - 1]}
            />
          ) : null}
          {tampil === 'tahun' ? (
            <RaportTahun data={data} tahun={tahun} bulan={bulan} />
          ) : null}
        </>
      )}
    </div>
  )
}

export default function RaportPage({ searchParams }: { searchParams: Params }) {
  return (
    <>
      <KepalaHalaqah judul="Raport" />
      <Suspense fallback={<KeadaanLayar keadaan="memuat" />}>
        <IsiRaport searchParams={searchParams} />
      </Suspense>
    </>
  )
}
