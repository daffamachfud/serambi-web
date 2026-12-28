import { formatAngka } from './hari-ini'
import { hijriah, namaBulan, type GeserBulan } from './hijriah'
import {
  bedaPersen,
  bulanRaport,
  rekapAmalan,
  ringkasPeriode,
  satuDesimal,
  type BulanRaport,
  type HariRaport,
  type RekapAmalan,
} from './raport'
import { persen } from './rekap'
import { tambahHari } from './waktu'

export type WarnaRewind = { latar: string; gelap: string; terang: string }

const RAMADHAN: WarnaRewind = {
  latar: '#0B1222',
  gelap: '#26324E',
  terang: '#F6D9A2',
}
const BERGILIR: WarnaRewind[] = [
  { latar: '#2C3F63', gelap: '#46587E', terang: '#F5F1E8' },
  { latar: '#7A3E22', gelap: '#A85A35', terang: '#F6E3CB' },
  { latar: '#3B5244', gelap: '#5B7A66', terang: '#E7ECE7' },
]

export function warnaRewind(bulan: number): WarnaRewind {
  return bulan === 9 ? RAMADHAN : BERGILIR[bulan % 3]!
}

// Kartu rewind tampil di Hari ini pada tanggal 1 sampai 3 bulan berikutnya.
const LAMA_KARTU = 3

export function bulanBaruSelesai(
  hariIni: string,
  geserBulan: GeserBulan,
): BulanRaport | null {
  const kini = hijriah(hariIni, { geserBulan })
  if (kini.tanggal > LAMA_KARTU) return null
  const akhirLalu = tambahHari(hariIni, -kini.tanggal)
  return bulanRaport(akhirLalu, akhirLalu, geserBulan)[0]!
}

// Layar dan gambar yang dibagikan disusun dari blok yang sama.
export type JenisTeks = 'kecil' | 'judul' | 'nama' | 'besar' | 'label' | 'teks'
export type Blok =
  | { jenis: JenisTeks; isi: string }
  | { jenis: 'jarak'; tinggi: number }
  | { jenis: 'batang'; nama: string; nilai: number }

const jarak = (tinggi: number): Blok => ({ jenis: 'jarak', tinggi })

export function judulRewind({ bulan, tahun }: BulanRaport): string {
  return `Rewind ${namaBulan(bulan)} ${tahun}`
}

function teksBeda(
  kini: number | null,
  lalu: number | null,
  bulanLalu: string,
): string | null {
  const n = bedaPersen(kini, lalu)
  if (n === null) return null
  if (n === 0) return `Sama dengan ${bulanLalu}`
  return `${n > 0 ? 'Naik' : 'Turun'} ${Math.abs(n)}% dari ${bulanLalu}`
}

function halamanAngka(rekap: RekapAmalan[], hariTerisi: number): Blok[] {
  const isi: Blok[][] = rekap
    .filter((r) => r.amalan.jenis === 'jumlah' && r.total > 0)
    .slice(0, 2)
    .map((r) => {
      const { nama, satuan } = r.amalan
      const juz =
        satuan === 'lembar' ? `, sekitar ${satuDesimal(r.total / 20)} juz` : ''
      return [
        { jenis: 'besar', isi: formatAngka(r.total) },
        ...(satuan
          ? [{ jenis: 'label' as const, isi: `${satuan}${juz}` }]
          : []),
        { jenis: 'teks', isi: nama },
      ]
    })
  const satu = rekap
    .filter((r) => r.amalan.jenis === 'satu' && r.penuh > 0)
    .sort((a, b) => b.penuh - a.penuh)
  const hari = satu.find((r) => /dhuha/i.test(r.amalan.nama)) ?? satu[0]
  if (hari) {
    isi.push([
      { jenis: 'nama', isi: `${hari.penuh} hari` },
      { jenis: 'teks', isi: `${hari.amalan.nama}, penuh` },
    ])
  }
  const semuaGrup = rekap.filter(
    (r) => r.amalan.jenis === 'grup' && r.amalan.satuan && r.total > 0,
  )
  // Grup berbobot seperti rawatib didahulukan karena angkanya lebih bercerita.
  const grup =
    semuaGrup.find((r) => r.amalan.bagian.some((b) => b.bobot > 1)) ??
    semuaGrup[0]
  if (grup) {
    isi.push([
      {
        jenis: 'nama',
        isi: `${satuDesimal(grup.total / grup.hari)} ${grup.amalan.satuan}`,
      },
      { jenis: 'teks', isi: `${grup.amalan.nama}, rata-rata sehari` },
    ])
  }
  if (isi.length === 0) {
    isi.push([
      { jenis: 'besar', isi: String(hariTerisi) },
      { jenis: 'label', isi: 'hari terisi' },
    ])
  }
  return [
    { jenis: 'kecil', isi: 'Dalam angka' },
    ...isi.flatMap((b) => [jarak(22), ...b]),
  ]
}

// Null berarti bulan itu tidak punya hari yang bisa dirangkum.
export function halamanRewind({
  halaqah,
  bulan,
  hari,
  lalu,
  hariLalu,
}: {
  halaqah: string
  bulan: BulanRaport
  hari: HariRaport[]
  lalu?: BulanRaport
  hariLalu: HariRaport[]
}): Blok[][] | null {
  const r = ringkasPeriode(hari)
  const rekap = rekapAmalan(hari)
  if (r.rata === null || r.hariTerisi === 0 || rekap.length === 0) return null

  const beda = lalu
    ? teksBeda(r.rata, ringkasPeriode(hariLalu).rata, namaBulan(lalu.bulan))
    : null
  const urut = [...rekap].sort((a, b) => b.rata - a.rata)
  const atas = urut[0]!
  const bawah = urut.at(-1)!
  const plus = rekap.reduce((s, x) => s + x.plus, 0)

  return [
    [
      { jenis: 'kecil', isi: halaqah },
      jarak(4),
      {
        jenis: 'judul',
        isi: bulan.bulan === 9 ? 'Ramadhanmu' : judulRewind(bulan),
      },
      jarak(36),
      { jenis: 'besar', isi: persen(r.rata) },
      { jenis: 'label', isi: `rata-rata ${r.hariDihitung} hari` },
      ...(beda ? [jarak(12), { jenis: 'teks' as const, isi: beda }] : []),
    ],
    [
      { jenis: 'kecil', isi: 'Paling konsisten' },
      jarak(4),
      { jenis: 'nama', isi: atas.amalan.nama },
      jarak(6),
      { jenis: 'teks', isi: `Penuh ${atas.penuh} dari ${atas.hari} hari` },
      ...(bawah.rata < atas.rata
        ? ([
            jarak(44),
            { jenis: 'kecil', isi: 'Bisa ditingkatkan' },
            jarak(4),
            { jenis: 'nama', isi: bawah.amalan.nama },
            jarak(6),
            {
              jenis: 'teks',
              isi: `Penuh ${bawah.penuh}, sebagian ${bawah.sebagian} hari`,
            },
          ] satisfies Blok[])
        : []),
    ],
    halamanAngka(rekap, r.hariTerisi),
    [
      { jenis: 'kecil', isi: 'Catatan plus' },
      jarak(4),
      { jenis: 'besar', isi: String(plus) },
      { jenis: 'label', isi: 'kali lebih dari target' },
      jarak(12),
      {
        jenis: 'teks',
        isi: plus
          ? 'Dicatat sebagai plus, tidak menambah persen.'
          : 'Belum ada catatan plus bulan ini.',
      },
      jarak(24),
      ...urut.slice(0, 6).map((x): Blok => ({
        jenis: 'batang',
        nama: x.amalan.nama,
        nilai: x.rata,
      })),
    ],
  ]
}

export function tautanRewind(
  halaqahId: string,
  kunci: string,
  asal?: 'hari-ini',
): string {
  const p = new URLSearchParams({ halaqah: halaqahId })
  if (asal) p.set('asal', asal)
  return `/raport/rewind/${kunci}?${p.toString()}`
}
