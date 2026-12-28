import Link from 'next/link'
import { MoonStars } from '@phosphor-icons/react/dist/ssr'
import { Group } from '@/components/ui/Group'
import { NavPeriode } from '@/components/ui/NavPeriode'
import { PersenBatang } from '@/components/ui/PersenBatang'
import { Row } from '@/components/ui/Row'
import {
  daftarUntukHari,
  formatAngka,
  hitungPekan,
  kunciPeriode,
  labelPendekHijriah,
  tanggalMasehi,
  tanggalPendek,
  tautanHariIni,
} from '@/lib/domain/hari-ini'
import { NAMA_BULAN, namaBulan } from '@/lib/domain/hijriah'
import { amalanBerlaku } from '@/lib/domain/daftar'
import { persen } from '@/lib/domain/rekap'
import {
  hariRaport,
  rekapAmalan,
  rentangHari,
  ringkasPeriode,
  selisihPersen,
  tabelRaport,
  tautanRaport,
  type BulanRaport,
  type DataRaport,
} from '@/lib/domain/raport'
import { tautanRewind } from '@/lib/domain/rewind'
import type { Amalan } from '@/lib/domain/types'
import { tambahHari } from '@/lib/domain/waktu'
import { BatangRekap } from './BatangRekap'
import { KalenderBulan } from './KalenderBulan'
import { TabelAmalan } from './TabelAmalan'
import { TigaAngka } from './TigaAngka'

function amalanPeriode(
  data: DataRaport,
  hari: string,
  jenis: 'pekanan' | 'bulanan',
): Amalan[] {
  return daftarUntukHari(
    data.daftar,
    hari,
    data.halaqah.geserBulan,
  ).amalan.filter((a) => a.jenis === jenis && amalanBerlaku(a, hari))
}

function BarisPeriode({
  data,
  amalan,
  hari,
}: {
  data: DataRaport
  amalan: Amalan
  hari: string
}) {
  const kunci = kunciPeriode(amalan, hari, data.halaqah.geserBulan)
  const angka =
    data.periode.find((p) => p.amalanId === amalan.id && p.kunci === kunci)
      ?.angka ?? 0
  return (
    <Row
      judul={amalan.nama}
      nilai={`${formatAngka(angka)} dari ${formatAngka(amalan.target ?? 0)} ${amalan.satuan ?? ''}`.trim()}
    />
  )
}

export function RaportHari({
  data,
  batas,
}: {
  data: DataRaport
  batas: string
}) {
  const { hariIni, halaqah } = data
  const dari = tambahHari(hariIni, -9)
  const hari = hariRaport(
    data,
    rentangHari(dari < batas ? batas : dari, hariIni),
  ).reverse()
  return (
    <Group
      judul="Sepuluh hari terakhir"
      catatan="Ketuk satu hari untuk membukanya di Hari ini."
    >
      {hari.map((h) => (
        <Row
          key={h.hari}
          href={tautanHariIni(halaqah.id, h.hari, hariIni)}
          judul={labelPendekHijriah(h.hari, halaqah.geserBulan)}
          subjudul={`${h.hari === hariIni ? 'Hari ini' : tanggalMasehi(h.hari)}, ${
            h.skor === null
              ? 'tidak dihitung'
              : h.terisi
                ? `${h.terpenuhi} dari ${h.dihitung} terpenuhi`
                : 'belum diisi'
          }`}
          kanan={h.skor === null ? null : <PersenBatang nilai={h.skor} />}
          chevron
        />
      ))}
    </Group>
  )
}

export function RaportPekan({
  data,
  senin,
  sebelum,
  sesudah,
}: {
  data: DataRaport
  senin: string
  sebelum: string | null
  sesudah: string | null
}) {
  const { hariIni, halaqah } = data
  const ahad = tambahHari(senin, 6)
  const akhir = ahad < hariIni ? ahad : hariIni
  const hari = hariRaport(data, rentangHari(senin, ahad))
  const { rata } = ringkasPeriode(hari)
  const sepekan = new Map(
    hari
      .filter((h) => !h.mendatang)
      .flatMap((h) => h.amalan)
      .filter((x) => x.amalan.targetSepekan)
      .map((x) => [x.amalan.id, x.amalan]),
  )
  const tautan = (p: string | null) =>
    p ? tautanRaport(halaqah.id, 'pekan', p) : null

  return (
    <>
      <NavPeriode
        judul={`${tanggalPendek(senin)} sampai ${tanggalPendek(ahad)}`}
        satuan="Pekan"
        sebelum={tautan(sebelum)}
        sesudah={tautan(sesudah)}
      />
      <TabelAmalan
        judul="Per amalan"
        hari={hari.map((h) => h.hari)}
        baris={tabelRaport(hari)}
        geserBulan={halaqah.geserBulan}
      />
      <Group catatan="Hari yang tidak dihitung tidak mengurangi rata-rata.">
        <Row judul="Rata-rata pekan" nilai={persen(rata)} />
        {[...sepekan.values()].map((a) => (
          <Row
            key={a.id}
            judul={a.nama}
            nilai={`${hitungPekan(data.isian, a.id, senin, hariIni)} dari ${a.targetSepekan} kali`}
          />
        ))}
        {amalanPeriode(data, akhir, 'pekanan').map((a) => (
          <BarisPeriode key={a.id} data={data} amalan={a} hari={akhir} />
        ))}
      </Group>
    </>
  )
}

export function RaportBulan({
  data,
  bulan,
  lalu,
  sesudah,
}: {
  data: DataRaport
  bulan: BulanRaport
  lalu: BulanRaport | undefined
  sesudah: BulanRaport | undefined
}) {
  const { hariIni, halaqah } = data
  const hari = hariRaport(data, rentangHari(bulan.awal, bulan.akhir))
  const r = ringkasPeriode(hari)
  const rataLalu = lalu
    ? ringkasPeriode(hariRaport(data, rentangHari(lalu.awal, lalu.akhir))).rata
    : null
  const sisa = hari.filter((h) => h.mendatang).length
  const amalan = rekapAmalan(hari)
  const akhir = bulan.akhir < hariIni ? bulan.akhir : hariIni
  const bulanan = amalanPeriode(data, akhir, 'bulanan')
  const tautan = (b: BulanRaport | undefined) =>
    b ? tautanRaport(halaqah.id, 'bulan', b.kunci) : null

  return (
    <>
      <NavPeriode
        judul={`${namaBulan(bulan.bulan)} ${bulan.tahun}`}
        satuan="Bulan"
        sebelum={tautan(lalu)}
        sesudah={tautan(sesudah)}
      />
      <KalenderBulan
        halaqahId={halaqah.id}
        hari={hari}
        hariIni={hariIni}
        geserBulan={halaqah.geserBulan}
      />
      <TigaAngka
        angka={[
          { nilai: persen(r.rata), label: 'rata-rata' },
          { nilai: `${r.hariTerisi}/${r.hariDihitung}`, label: 'hari terisi' },
          { nilai: selisihPersen(r.rata, rataLalu), label: 'dari bulan lalu' },
        ]}
        catatan={`${sisa > 0 ? `Bulan berjalan, ${sisa} hari lagi. ` : ''}Hari yang tidak dihitung tidak mengurangi rata-rata.`}
      />
      {amalan.length > 0 ? (
        <Group
          judul="Per amalan"
          catatan="Sebagian dihitung sesuai nilai pilihannya. Lebih dari target tetap 100% dan dicatat sebagai plus."
        >
          {amalan.map((a) => (
            <BatangRekap key={a.amalan.id} r={a} />
          ))}
        </Group>
      ) : null}
      {bulanan.length > 0 ? (
        <Group judul="Target bulanan">
          {bulanan.map((a) => (
            <BarisPeriode key={a.id} data={data} amalan={a} hari={akhir} />
          ))}
        </Group>
      ) : null}
      {sisa > 0 || bulan.akhir === hariIni ? (
        <p className="fn px-4 text-center text-sek">
          Rewind {namaBulan(bulan.bulan)} terbit saat maghrib di hari terakhir.
        </p>
      ) : r.hariTerisi > 0 ? (
        <Link
          href={tautanRewind(halaqah.id, bulan.kunci)}
          className="hl flex min-h-[var(--tinggi-tombol)] items-center justify-center rounded-[var(--radius-tombol)] bg-isi px-4 text-teks"
        >
          Lihat rewind {namaBulan(bulan.bulan)}
        </Link>
      ) : null}
    </>
  )
}

export function RaportTahun({
  data,
  tahun,
  bulan,
}: {
  data: DataRaport
  tahun: number
  bulan: BulanRaport[]
}) {
  const kini = bulan[0]!
  const tahunAda = new Set(bulan.map((b) => b.tahun))
  const tautan = (t: number) =>
    tahunAda.has(t) ? tautanRaport(data.halaqah.id, 'tahun', String(t)) : null

  return (
    <>
      <NavPeriode
        judul={`Tahun ${tahun} H`}
        satuan="Tahun"
        sebelum={tautan(tahun - 1)}
        sesudah={tautan(tahun + 1)}
      />
      <Group
        catatan={`Raport tahunan lengkap terbit setelah Zulhijah ${tahun} selesai. Bulan sebelum kamu bergabung tidak dihitung.`}
      >
        {NAMA_BULAN.map((nama, i) => {
          const b = bulan.find((x) => x.tahun === tahun && x.bulan === i + 1)
          const r = b
            ? ringkasPeriode(hariRaport(data, rentangHari(b.awal, b.akhir)))
            : null
          const ada = b && r && r.rata !== null
          const mendatang = tahun === kini.tahun && i + 1 > kini.bulan
          return (
            <Row
              key={nama}
              judul={nama}
              subjudul={
                ada
                  ? `${b === kini ? 'Bulan berjalan, ' : ''}${r.hariTerisi} dari ${r.hariDihitung} hari terisi`
                  : mendatang
                    ? 'Belum berjalan'
                    : 'Belum ada catatan'
              }
              href={
                ada
                  ? tautanRaport(data.halaqah.id, 'bulan', b.kunci)
                  : undefined
              }
              kanan={
                <>
                  {i === 8 ? (
                    <MoonStars size={18} className="text-tint" aria-hidden />
                  ) : null}
                  {ada ? <PersenBatang nilai={r.rata!} /> : null}
                </>
              }
              chevron={Boolean(ada)}
            />
          )
        })}
      </Group>
    </>
  )
}
