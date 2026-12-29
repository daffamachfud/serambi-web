import { Suspense } from 'react'
import { io } from 'next/cache'
import { CatatanAnggota } from '@/components/halaqah/CatatanAnggota'
import { CobaLagi } from '@/components/halaqah/CobaLagi'
import { TabelAmalan } from '@/components/halaqah/TabelAmalan'
import {
  GalatLayar,
  KepalaHalaqah,
  MemuatHalaqah,
} from '@/components/halaqah/TampilanHalaqah'
import { TigaAngka } from '@/components/halaqah/TigaAngka'
import { EmptyState } from '@/components/ui/EmptyState'
import { wajibProfil } from '@/lib/auth/wajib-profil'
import { bacaRekap, bacaRincianAnggota, GalatHalaqah } from '@/lib/db/halaqah'
import { tanggalPendek } from '@/lib/domain/hari-ini'
import { hijriah, namaBulan } from '@/lib/domain/hijriah'
import { hariAmalan } from '@/lib/domain/maghrib'
import { persen, rekapHalaqah, tabelHari, teksOrang } from '@/lib/domain/rekap'
import { tambahHari, tanggalDiZona } from '@/lib/domain/waktu'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function IsiAnggota({
  params,
}: {
  params: Promise<{ id: string; orang: string }>
}) {
  await wajibProfil()
  await io()
  const { id, orang: mentah } = await params
  const sekarang = new Date()
  const kembali = { href: `/pantau/${id}`, label: 'Rekap' }

  async function muat() {
    const data = UUID.test(id) ? await bacaRekap(id, sekarang) : null
    const orang = data?.orang.find((o) => o.id === decodeURIComponent(mentah))
    if (!data || !orang) return null
    const hari = hariAmalan(sekarang, data)
    const rincian = await bacaRincianAnggota(
      data.id,
      orang.id,
      tambahHari(hari, -6),
      hari,
    )
    return rincian ? { data, orang, hari, rincian } : null
  }

  let hasil: Awaited<ReturnType<typeof muat>>
  try {
    hasil = await muat()
  } catch (error) {
    if (!(error instanceof GalatHalaqah)) throw error
    return (
      <>
        <KepalaHalaqah judul="Anggota" kembali={kembali} />
        <GalatLayar pesan={error.message}>
          <CobaLagi />
        </GalatLayar>
      </>
    )
  }

  if (!hasil) {
    return (
      <>
        <KepalaHalaqah
          judul="Anggota"
          kembali={{ href: '/pantau', label: 'Pantau' }}
        />
        <EmptyState
          judul="Anggota tidak ditemukan"
          kalimat="Orang ini tidak ikut mengisi di halaqah yang kamu pegang."
        />
      </>
    )
  }

  const { data, orang, hari, rincian } = hasil
  const ringkas = (rentang: 'pekan' | 'bulan') =>
    rekapHalaqah(data, hari, rentang).orang.find((o) => o.id === orang.id)!
  const pekan = ringkas('pekan')
  const bulan = ringkas('bulan')
  const namaBulanIni = namaBulan(hijriah(hari, data).bulan)
  const tujuh = Array.from({ length: 7 }, (_, i) => tambahHari(hari, i - 6))
  const sapaan = `Assalamualaikum ${orang.nama}, apa kabar? Semoga sehat selalu. Kalau ada yang bisa dibantu, kabari ya.`

  return (
    <>
      <KepalaHalaqah judul={orang.nama} kembali={kembali} />
      <div className="flex flex-col gap-5 px-4 pt-2 pb-6">
        <TigaAngka
          angka={[
            { nilai: persen(pekan.rata), label: 'pekan ini' },
            { nilai: persen(bulan.rata), label: `bulan ${namaBulanIni}` },
            {
              nilai: `${bulan.hariTerisi}/${bulan.hariDihitung}`,
              label: 'hari terisi',
            },
          ]}
          catatan={`${teksOrang(pekan)}. Hari terisi dihitung selama ${namaBulanIni}.`}
        />

        <TabelAmalan
          judul="7 hari terakhir"
          hari={tujuh}
          baris={tabelHari(data, orang, rincian.isian, tujuh)}
          geserBulan={data.geserBulan}
        />

        {rincian.catatan ? (
          <>
            <div className="flex flex-col gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(sapaan)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hl flex min-h-[var(--tinggi-tombol)] items-center justify-center rounded-[var(--radius-tombol)] bg-isi px-4 text-teks"
              >
                Sapa lewat WhatsApp
              </a>
              <p className="fn px-4 text-sek">
                Pilih kontak {orang.nama} di WhatsApp. Pesannya bisa kamu ubah
                sebelum dikirim.
              </p>
            </div>
            <CatatanAnggota
              halaqahId={data.id}
              halaqah={data.nama}
              orang={{ id: orang.id, nama: orang.nama }}
              catatan={rincian.catatan.map((c) => ({
                id: c.id,
                isi: c.isi,
                keterangan: `${c.saya ? 'Kamu' : c.penulis}, ${tanggalPendek(
                  tanggalDiZona(new Date(c.dibuatPada), data.zonaWaktu),
                )}`,
              }))}
            />
          </>
        ) : null}
      </div>
    </>
  )
}

export default function AnggotaPage({
  params,
}: {
  params: Promise<{ id: string; orang: string }>
}) {
  return (
    <Suspense fallback={<MemuatHalaqah />}>
      <IsiAnggota params={params} />
    </Suspense>
  )
}
