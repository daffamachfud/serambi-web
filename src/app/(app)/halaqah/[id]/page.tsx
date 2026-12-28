import { Suspense } from 'react'
import Link from 'next/link'
import {
  CalendarDots,
  ChartBar,
  Clock,
  GearSix,
  ListChecks,
  UsersThree,
} from '@phosphor-icons/react/dist/ssr'
import {
  AksiGabung,
  KelolaHalaqah,
  KeluarHalaqah,
} from '@/components/halaqah/AksiHalaqah'
import {
  GalatLayar,
  KepalaHalaqah,
  MemuatHalaqah,
  PapanHalaqah,
} from '@/components/halaqah/TampilanHalaqah'
import { Avatar } from '@/components/ui/Avatar'
import { EmptyState } from '@/components/ui/EmptyState'
import { Group } from '@/components/ui/Group'
import { Row } from '@/components/ui/Row'
import { wajibProfil } from '@/lib/auth/wajib-profil'
import { bacaDetailHalaqah, GalatHalaqah } from '@/lib/db/halaqah'
import { hijriah, kunciBulan, labelHijriah } from '@/lib/domain/hijriah'
import { hariAmalan } from '@/lib/domain/maghrib'
import { namaAcuan } from '@/lib/domain/pengaturan'
import { tanggalDiZona, ZONA_JAKARTA } from '@/lib/domain/waktu'
import { io } from 'next/cache'

const kembali = { href: '/halaqah', label: 'Halaqah' }

async function IsiDetail({ params }: { params: Promise<{ id: string }> }) {
  await wajibProfil()
  await io()
  const { id } = await params
  const sekarang = new Date()

  async function muat() {
    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        id,
      )
    ) {
      return null
    }
    const awal = tanggalDiZona(sekarang, ZONA_JAKARTA)
    let h = await bacaDetailHalaqah(id, awal)
    let hari = awal
    if (h?.anggotaSaya) {
      hari = hariAmalan(sekarang, {
        lat: Number(h.lat ?? -6.2088),
        lng: Number(h.lng ?? 106.8456),
        zonaWaktu: h.zonaWaktu || ZONA_JAKARTA,
      })
      if (hari !== awal) h = await bacaDetailHalaqah(id, hari)
    }
    return h ? { h, hari } : null
  }

  let data
  try {
    data = await muat()
  } catch (error) {
    if (error instanceof GalatHalaqah) {
      return (
        <>
          <KepalaHalaqah judul="Halaqah" kembali={kembali} />
          <GalatLayar pesan={error.message} />
        </>
      )
    }
    throw error
  }

  if (!data) {
    return (
      <>
        <KepalaHalaqah judul="Halaqah" kembali={kembali} />
        <EmptyState
          judul="Halaqah tidak ditemukan"
          kalimat="Halaqah ini tidak tersedia untuk kamu. Kalau punya tautan undangan, buka tautan tersebut."
        />
        <div className="px-4 text-center">
          <Link href="/halaqah/cari" className="hl text-tint">
            Cari halaqah
          </Link>
        </div>
      </>
    )
  }

  const { h, hari } = data
  const orang = h.orang ?? []
  const host = orang.filter((o) => o.peran === 'host')
  const anggota = orang.filter((o) => o.ikutMengisi)
  const jumlah = h.jumlahAnggota ?? 0
  const sudah = h.sudahIsi ?? 0
  const geserBulan = h.geserBulan ?? {}
  const kini = hijriah(hari, { geserBulan })

  return (
    <>
      <PapanHalaqah
        nama={h.nama}
        palet={h.palet}
        tampil={h.tampil}
        lokasi={h.lokasi}
        kembali={kembali}
        subjudul={[h.anggotaSaya ? `${jumlah} anggota` : '', h.jadwal]
          .filter(Boolean)
          .join(', ')}
      />
      <div className="flex flex-col gap-5 px-4 pt-5 pb-6">
        {h.deskripsi ? <p className="bd px-4">{h.deskripsi}</p> : null}

        {!h.anggotaSaya ? (
          <>
            <AksiGabung id={h.id} permintaanId={h.permintaanId} />
            <Group catatan="Isi halaqah, termasuk catatan yaumiyyah, hanya terlihat oleh anggotanya.">
              <Row judul="Pertemuan" nilai={h.jadwal || 'Belum ditentukan'} />
            </Group>
          </>
        ) : (
          <>
            <Group>
              <div className="border-b border-garis">
                <Row
                  judul={`${sudah} dari ${jumlah} sudah isi hari ini`}
                  subjudul="Tanpa angka tiap orang"
                  kiri={
                    <UsersThree size={24} className="text-sek" aria-hidden />
                  }
                />
                {jumlah > 0 ? (
                  <div
                    aria-hidden
                    className="flex flex-wrap gap-1.5 px-4 pb-3 pl-[52px]"
                  >
                    {Array.from({ length: Math.min(jumlah, 40) }, (_, i) => (
                      <span
                        key={i}
                        className={`h-2 w-2 rounded-full ${
                          i <
                          (jumlah <= 40
                            ? sudah
                            : Math.round((sudah / jumlah) * 40))
                            ? 'bg-ok'
                            : 'bg-isi2'
                        }`}
                      />
                    ))}
                  </div>
                ) : null}
              </div>
              <Row
                judul={h.jadwal || 'Jadwal belum ditentukan'}
                subjudul={h.tempat || undefined}
                kiri={<Clock size={24} className="text-sek" aria-hidden />}
              />
            </Group>

            {h.hostSaya ? (
              <>
                <Group>
                  <Row
                    judul="Rekap anggota"
                    subjudul="Hanya terlihat oleh host"
                    href={`/pantau/${h.id}`}
                    chevron
                    kiri={
                      <ChartBar size={24} className="text-sek" aria-hidden />
                    }
                  />
                  <Row
                    judul="Kelola amalan"
                    subjudul="Susun daftar harian dan musiman"
                    href={`/halaqah/${h.id}/amalan`}
                    chevron
                    kiri={
                      <ListChecks size={24} className="text-sek" aria-hidden />
                    }
                  />
                  <Row
                    judul="Pengaturan halaqah"
                    subjudul="Nama, kalender, isi mundur, dan peranmu"
                    href={`/halaqah/${h.id}/pengaturan`}
                    chevron
                    kiri={
                      <GearSix size={24} className="text-sek" aria-hidden />
                    }
                  />
                </Group>
                <KelolaHalaqah h={h} />
              </>
            ) : null}

            <Group
              judul="Kalender halaqah"
              catatan="Semua anggota memakai tanggal yang sama. Kalender diatur oleh host."
            >
              <Row
                judul="Hari ini"
                nilai={labelHijriah(kini)}
                href={
                  orang.some((o) => o.saya && o.ikutMengisi)
                    ? `/hari-ini?halaqah=${h.id}`
                    : undefined
                }
                chevron={orang.some((o) => o.saya && o.ikutMengisi)}
                kiri={
                  <CalendarDots size={24} className="text-sek" aria-hidden />
                }
              />
              <Row
                judul="Acuan kalender"
                nilai={`${namaAcuan(h.acuan)}${
                  geserBulan[kunciBulan(kini)] ? ', disesuaikan' : ''
                }`}
              />
              <Row judul="Hari berganti" nilai="Saat maghrib" />
            </Group>

            <Group judul="Host">
              {host.map((o) => (
                <Row
                  key={o.id}
                  judul={o.saya ? `${o.nama} (kamu)` : o.nama}
                  subjudul={`${o.sebutan || 'Host'}${
                    o.ikutMengisi ? ', ikut mengisi' : ''
                  }`}
                  kiri={<Avatar nama={o.nama} ukuran={40} />}
                />
              ))}
            </Group>

            <section className="flex flex-col gap-3">
              <h2 className="fn px-4 text-sek">Anggota</h2>
              {anggota.length > 0 ? (
                <ul className="flex flex-wrap gap-x-2 gap-y-3 px-4">
                  {anggota.map((o) => (
                    <li
                      key={o.id}
                      className="flex w-[58px] flex-col items-center gap-1"
                    >
                      <Avatar nama={o.nama} ukuran={44} />
                      <span className="c1 w-full truncate text-center">
                        {o.saya ? 'Kamu' : o.nama}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="sh px-4 text-sek">
                  Belum ada anggota yang mengisi yaumiyyah.
                </p>
              )}
            </section>

            <KeluarHalaqah id={h.id} nama={h.nama} />
          </>
        )}
      </div>
    </>
  )
}

export default function DetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  return (
    <Suspense fallback={<MemuatHalaqah />}>
      <IsiDetail params={params} />
    </Suspense>
  )
}
