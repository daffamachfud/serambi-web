import { amalanBerlaku, daftarAktif } from './daftar'
import { hariBulan } from './hari-ini'
import { hijriah, type GeserBulan } from './hijriah'
import { hariAmalan, type LokasiHalaqah } from './maghrib'
import { kunciPekan } from './periode'
import type { Amalan, DaftarAmalan, StatusIsian } from './types'
import { tambahHari } from './waktu'

export type AmalanRekap = Pick<
  Amalan,
  'id' | 'nama' | 'jenis' | 'targetSepekan' | 'aktif' | 'mulai' | 'selesai'
>

export type DaftarRekap = DaftarAmalan & { amalan: AmalanRekap[] }

// Hanya hari yang terisi atau tidak dihitung yang punya baris.
export type HariRekap = {
  hari: string
  terisi: boolean
  tidakDihitung: boolean
  // Jumlah nilai per daftar amalan. Pembaginya dihitung di sini.
  nilai: Record<string, number>
}

export type OrangRekap = {
  id: string
  nama: string
  saya: boolean
  bergabungPada: string | null
  catatan: HariRekap[]
}

export type DataRekap = LokasiHalaqah & {
  id: string
  nama: string
  palet: string
  tampil: string
  jadwal: string
  geserBulan: GeserBulan
  sebutan: string | null
  permintaan: number
  daftar: DaftarRekap[]
  orang: OrangRekap[]
}

export type IsianRekap = {
  amalanId: string
  hari: string
  nilai: number
  status: StatusIsian
  plus: boolean
}

export type CatatanHost = {
  id: string
  isi: string
  penulis: string
  saya: boolean
  dibuatPada: string
}

export type RincianAnggota = {
  isian: IsianRekap[]
  catatan: CatatanHost[] | null
}

export type Rentang = 'hari' | 'pekan' | 'bulan'

// Data yang dibaca harus mencakup satu bulan Hijriah penuh dan batas ini.
export const BATAS_KOSONG = 30
export const HARI_DIBACA = 36

export function hariRentang(
  rentang: Rentang,
  hariIni: string,
  geserBulan: GeserBulan,
): string[] {
  const awal =
    rentang === 'hari'
      ? hariIni
      : rentang === 'pekan'
        ? kunciPekan(hariIni)
        : hariBulan(hariIni, geserBulan).awal
  const hasil: string[] = []
  for (let h = awal; h <= hariIni; h = tambahHari(h, 1)) hasil.push(h)
  return hasil
}

function amalanPada(
  daftar: DaftarRekap[],
  hari: string,
  geserBulan: GeserBulan,
) {
  const d = daftarAktif(daftar, hijriah(hari, { geserBulan }).bulan, hari)
  return {
    daftarId: d.id,
    harian: d.amalan.filter(
      (a) =>
        amalanBerlaku(a, hari) &&
        (a.jenis === 'satu' || a.jenis === 'grup' || a.jenis === 'jumlah'),
    ),
  }
}

export function mulaiIkut(
  orang: Pick<OrangRekap, 'bergabungPada'>,
  lokasi: LokasiHalaqah,
): string | null {
  return orang.bergabungPada
    ? hariAmalan(new Date(orang.bergabungPada), lokasi)
    : null
}

// Null berarti hari itu tidak ikut rata-rata: tidak dihitung, belum bergabung,
// atau tidak ada amalan yang dinilai.
export function skorRekap(
  data: Pick<DataRekap, 'daftar' | 'geserBulan'>,
  catatan: HariRekap | undefined,
  hari: string,
  mulai: string | null,
): number | null {
  if (catatan?.tidakDihitung) return null
  if (!catatan?.terisi && mulai && hari < mulai) return null
  const { daftarId, harian } = amalanPada(data.daftar, hari, data.geserBulan)
  const dihitung = harian.filter((a) => !a.targetSepekan).length
  if (dihitung === 0) return null
  return Math.min(1, (catatan?.nilai[daftarId] ?? 0) / dihitung)
}

export function rataRata(skor: (number | null)[]): number | null {
  const ada = skor.filter((s) => s !== null)
  if (ada.length === 0) return null
  return ada.reduce((a, b) => a + b, 0) / ada.length
}

export function hariKosong(
  catatan: HariRekap[],
  hariIni: string,
  mulai: string | null,
): number {
  const putus = new Set(
    catatan.filter((c) => c.terisi || c.tidakDihitung).map((c) => c.hari),
  )
  let n = 0
  for (let h = hariIni; n < BATAS_KOSONG; h = tambahHari(h, -1)) {
    if (putus.has(h) || (mulai && h < mulai)) break
    n++
  }
  return n
}

export type RingkasOrang = {
  id: string
  nama: string
  saya: boolean
  rata: number | null
  hariTerisi: number
  // Hari sebelum bergabung dan hari kosong yang tidak dihitung tidak termasuk.
  hariDihitung: number
  kosong: number
  perluDisapa: boolean
  hariIni: 'sudah' | 'belum' | 'tidak-dihitung'
}

export type RingkasRekap = {
  orang: RingkasOrang[]
  rata: number | null
  sudahIsi: number
  perluDisapa: number
}

export function rekapHalaqah(
  data: DataRekap,
  hariIni: string,
  rentang: Rentang,
): RingkasRekap {
  const hari = hariRentang(rentang, hariIni, data.geserBulan)
  const orang = data.orang
    .map((o): RingkasOrang => {
      const mulai = mulaiIkut(o, data)
      const peta = new Map(o.catatan.map((c) => [c.hari, c]))
      const kini = peta.get(hariIni)
      const kosong = hariKosong(o.catatan, hariIni, mulai)
      const skor = hari.map((h) => skorRekap(data, peta.get(h), h, mulai))
      return {
        id: o.id,
        nama: o.nama,
        saya: o.saya,
        rata: rataRata(skor),
        hariTerisi: hari.filter((h) => peta.get(h)?.terisi).length,
        hariDihitung: hari.filter(
          (h, i) => peta.get(h)?.terisi || skor[i] !== null,
        ).length,
        kosong,
        perluDisapa: kosong >= 2 && !o.saya,
        hariIni: kini?.terisi
          ? 'sudah'
          : kini?.tidakDihitung
            ? 'tidak-dihitung'
            : 'belum',
      }
    })
    // Urut nama, bukan persen, supaya tidak menjadi papan peringkat.
    .sort(
      (a, b) =>
        Number(b.perluDisapa) - Number(a.perluDisapa) ||
        a.nama.localeCompare(b.nama, 'id'),
    )
  return {
    orang,
    rata: rataRata(orang.map((o) => o.rata)),
    sudahIsi: orang.filter((o) => o.hariIni === 'sudah').length,
    perluDisapa: orang.filter((o) => o.perluDisapa).length,
  }
}

export function persen(n: number | null): string {
  return n === null ? '-' : `${Math.round(n * 100)}%`
}

export function teksKosong(n: number): string {
  return n >= BATAS_KOSONG
    ? `Belum isi ${BATAS_KOSONG} hari lebih`
    : `Belum isi ${n} hari`
}

export function teksOrang(o: Pick<RingkasOrang, 'kosong' | 'hariIni'>): string {
  if (o.kosong >= 2) return teksKosong(o.kosong)
  if (o.hariIni === 'sudah') return 'Sudah isi hari ini'
  if (o.hariIni === 'tidak-dihitung') return 'Tidak dihitung hari ini'
  return 'Belum isi hari ini'
}

export type Sel = {
  hari: string
  keadaan: StatusIsian | 'kosong' | 'tidak-dihitung' | 'tiada'
  nilai: number
  plus: boolean
}

export type BarisTabel = { id: string; nama: string; sel: Sel[] }

// Tabel amalan x hari. Amalan hari terbaru di atas, lalu amalan yang sudah
// diganti tetapi masih berlaku di hari sebelumnya.
export function tabelHari(
  data: DataRekap,
  orang: OrangRekap,
  isian: IsianRekap[],
  hari: string[],
): BarisTabel[] {
  const mulai = mulaiIkut(orang, data)
  const catatan = new Map(orang.catatan.map((c) => [c.hari, c]))
  const isi = new Map(isian.map((i) => [`${i.amalanId}:${i.hari}`, i]))
  const berlaku = new Map(
    hari.map((h) => [h, amalanPada(data.daftar, h, data.geserBulan).harian]),
  )
  const amalan = new Map<string, string>()
  for (const h of [...hari].reverse()) {
    for (const a of berlaku.get(h) ?? []) {
      if (!amalan.has(a.id)) amalan.set(a.id, a.nama)
    }
  }
  return [...amalan].map(([id, nama]) => ({
    id,
    nama,
    sel: hari.map((h): Sel => {
      const c = catatan.get(h)
      const i = isi.get(`${id}:${h}`)
      let keadaan: Sel['keadaan'] = i?.status ?? 'kosong'
      if (!berlaku.get(h)?.some((a) => a.id === id)) keadaan = 'tiada'
      else if (c?.tidakDihitung) keadaan = 'tidak-dihitung'
      else if (!c?.terisi && mulai && h < mulai) keadaan = 'tiada'
      return {
        hari: h,
        keadaan,
        nilai: i ? Number(i.nilai) : 0,
        plus: i?.plus ?? false,
      }
    }),
  }))
}

// Pesan untuk grup WA. Sengaja tanpa nama dan tanpa angka per orang.
export function teksRekapGrup(
  nama: string,
  keterangan: string,
  rentang: Rentang,
  r: Pick<RingkasRekap, 'rata' | 'sudahIsi' | 'orang'>,
): string {
  const label = { hari: 'hari ini', pekan: 'pekan ini', bulan: 'bulan ini' }
  return [
    `Rekap yaumiyyah ${nama}`,
    keterangan,
    '',
    `Sudah isi hari ini: ${r.sudahIsi} dari ${r.orang.length} orang`,
    ...(r.rata === null
      ? []
      : [`Rata-rata halaqah ${label[rentang]}: ${persen(r.rata)}`]),
  ].join('\n')
}
