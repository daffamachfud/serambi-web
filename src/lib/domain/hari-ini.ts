import { amalanBerlaku, daftarAktif } from './daftar'
import { hijriah, namaBulan, type GeserBulan } from './hijriah'
import { waktuMaghrib, type LokasiHalaqah } from './maghrib'
import { jumlahIsian, nilaiIsian, plusIsian, statusIsian } from './nilai'
import { kunciBulan, kunciPekan } from './periode'
import type {
  Amalan,
  DaftarAmalan,
  KodeGrup,
  KodeIsian,
  KodeSatu,
  Pilihan,
  StatusIsian,
} from './types'
import { tambahHari, tanggalDiZona } from './waktu'

export type Isian = {
  amalanId: string
  hari: string
  kode: KodeIsian
  nilai: number
  status: StatusIsian
  plus: boolean
  jumlah: number | null
}

export type IsianPeriode = {
  amalanId: string
  kunci: string
  angka: number
}

export type HalaqahIsi = LokasiHalaqah & {
  id: string
  nama: string
  geserBulan: GeserBulan
  bolehMundur: number
  pengingat: string
}

export type DataHariIni = {
  halaqah: HalaqahIsi
  pilihanHalaqah: { id: string; nama: string }[]
  daftar: (DaftarAmalan & { amalan: Amalan[] })[]
  isian: Isian[]
  periode: IsianPeriode[]
  udzur: string[]
  host: { sebutan: string | null; saya: boolean }[]
  sayaHost: boolean
  sebutanSaya: string | null
}

export const NAMA_HARI = [
  'Ahad',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
] as const

export const HARI_PENDEK = [
  'Ahd',
  'Sen',
  'Sel',
  'Rab',
  'Kam',
  'Jum',
  'Sab',
] as const

const BULAN_MASEHI = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const

export function tanggalSah(nilai: unknown): nilai is string {
  if (typeof nilai !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(nilai)) {
    return false
  }
  const d = new Date(`${nilai}T12:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === nilai
}

export function pilihHari(nilai: unknown, hariIni: string): string {
  if (
    tanggalSah(nilai) &&
    nilai <= hariIni &&
    nilai >= tambahHari(hariIni, -366)
  ) {
    return nilai
  }
  return hariIni
}

export function bisaDiisi(
  hari: string,
  hariIni: string,
  bolehMundur: number,
): boolean {
  return hari <= hariIni && hari >= tambahHari(hariIni, -bolehMundur)
}

export function indeksHari(hari: string): number {
  return new Date(`${hari}T12:00:00Z`).getUTCDay()
}

export function tanggalPendek(hari: string): string {
  const d = new Date(`${hari}T12:00:00Z`)
  return `${d.getUTCDate()} ${BULAN_MASEHI[d.getUTCMonth()]}`
}

export function tanggalMasehi(hari: string): string {
  return `${NAMA_HARI[indeksHari(hari)]}, ${tanggalPendek(hari)}`
}

export function jamDiZona(waktu: Date, zona: string): string {
  const bagian = new Intl.DateTimeFormat('en-GB', {
    timeZone: zona,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(waktu)
  const ambil = (t: string) => bagian.find((p) => p.type === t)?.value ?? '00'
  return `${ambil('hour')}.${ambil('minute')}`
}

export type SuasanaLangit =
  | 'subuh'
  | 'siang'
  | 'maghrib'
  | 'malam'
  | 'ramadhan-siang'
  | 'ramadhan-malam'
  | 'udzur'

export function infoWaktu(
  sekarang: Date,
  lokasi: LokasiHalaqah,
  ramadhan: boolean,
  udzur: boolean,
) {
  const lokal = tanggalDiZona(sekarang, lokasi.zonaWaktu)
  const maghrib = waktuMaghrib(lokasi, lokal)
  const malam = sekarang.getTime() >= maghrib.getTime()
  // Pagi dan petang di Indonesia hampir simetris terhadap tengah hari matahari.
  const syuruq = new Date(
    2 * (Date.parse(`${lokal}T12:00:00Z`) - lokasi.lng * 4 * 60_000) -
      maghrib.getTime(),
  )
  const subuh = new Date(syuruq.getTime() - 75 * 60_000)

  let langit: SuasanaLangit
  if (udzur) langit = 'udzur'
  else if (ramadhan) langit = malam ? 'ramadhan-malam' : 'ramadhan-siang'
  else if (malam || sekarang < subuh) langit = 'malam'
  else if (sekarang < syuruq) langit = 'subuh'
  else if (maghrib.getTime() - sekarang.getTime() <= 60 * 60_000)
    langit = 'maghrib'
  else langit = 'siang'

  const sisaMenit = Math.max(
    0,
    Math.ceil((maghrib.getTime() - sekarang.getTime()) / 60_000),
  )
  return {
    malam,
    langit,
    maghrib: jamDiZona(maghrib, lokasi.zonaWaktu),
    sisaMenit,
  }
}

export function labelSisa(menit: number): string {
  if (menit < 60) return `${menit} menit lagi`
  const jam = Math.floor(menit / 60)
  const sisa = menit % 60
  return sisa ? `${jam} jam ${sisa} menit lagi` : `${jam} jam lagi`
}

export function hariBulan(
  hari: string,
  geserBulan: GeserBulan,
): { awal: string; akhir: string } {
  const kunci = kunciBulan(hijriah(hari, { geserBulan }))
  const h = hijriah(hari, { geserBulan })
  let awal = tambahHari(hari, 1 - h.tanggal)
  // Pergeseran kalender tetap mempertahankan urutan hari.
  while (kunciBulan(hijriah(tambahHari(awal, -1), { geserBulan })) === kunci) {
    awal = tambahHari(awal, -1)
  }
  let akhir = awal
  for (let i = 0; i < 31; i++) {
    const berikut = tambahHari(akhir, 1)
    if (kunciBulan(hijriah(berikut, { geserBulan })) !== kunci) break
    akhir = berikut
  }
  return { awal, akhir }
}

export function rentangData(
  hari: string,
  hariIni: string,
  geserBulan: GeserBulan,
): { dari: string; sampai: string } {
  const kandidat = [
    tambahHari(hariIni, -6),
    kunciPekan(hari),
    hariBulan(hari, geserBulan).awal,
    hari,
  ].sort()
  return { dari: kandidat[0] ?? hari, sampai: hariIni }
}

export function daftarUntukHari(
  daftar: DataHariIni['daftar'],
  hari: string,
  geserBulan: GeserBulan,
) {
  const aktif = daftarAktif(daftar, hijriah(hari, { geserBulan }).bulan, hari)
  return daftar.find((d) => d.id === aktif.id)!
}

export function amalanPadaHari(
  daftar: DataHariIni['daftar'],
  isian: Isian[],
  hari: string,
  geserBulan: GeserBulan,
): Amalan[] {
  const d = daftarUntukHari(daftar, hari, geserBulan)
  return d.amalan.filter(
    (a) =>
      amalanBerlaku(a, hari) ||
      // Baris lama yang dimatikan tanpa tanggal tetap tampil di hari yang terisi.
      (!a.aktif &&
        !a.selesai &&
        isian.some((i) => i.amalanId === a.id && i.hari === hari)),
  )
}

export function skorHari(
  items: { amalan: Amalan; isian?: Isian }[],
): number | null {
  if (items.length === 0) return null
  return items.reduce((s, i) => s + (i.isian?.nilai ?? 0), 0) / items.length
}

export function ringkasHari(
  data: Pick<DataHariIni, 'daftar' | 'isian' | 'udzur' | 'halaqah'>,
  hari: string,
) {
  const udzur = data.udzur.includes(hari)
  const semua = amalanPadaHari(
    data.daftar,
    data.isian,
    hari,
    data.halaqah.geserBulan,
  )
  const harian = semua.filter(
    (a) => a.jenis === 'satu' || a.jenis === 'grup' || a.jenis === 'jumlah',
  )
  const dihitung = harian.filter(
    (a) => !a.targetSepekan && !(udzur && a.gugurSaatUdzur),
  )
  const items = dihitung.map((amalan) => ({
    amalan,
    isian: data.isian.find((i) => i.amalanId === amalan.id && i.hari === hari),
  }))
  return {
    udzur,
    semua,
    harian,
    items,
    skor: skorHari(items),
    terpenuhi: items.filter((i) => i.isian?.status === 'penuh').length,
  }
}

export function formatAngka(n: number): string {
  return (Math.round(n * 100) / 100).toString().replace('.', ',')
}

function gabung(bagian: (string | number)[]): string {
  return bagian.filter((x) => x !== '').join(' ')
}

export function teksIsian(a: Amalan, isian?: Isian): string {
  const satuan = a.satuan ?? ''
  const sama = a.bagian.every((b) => b.bobot === 1)
  if (!isian) {
    if (a.jenis === 'grup') {
      return sama
        ? `0 dari ${gabung([a.bagian.length, (a.tanda ?? '').toLowerCase()])}`
        : `0 dari ${gabung([
            formatAngka(a.bagian.reduce((s, b) => s + b.bobot, 0)),
            satuan,
          ])}`
    }
    if (a.jenis === 'jumlah') {
      return `Target ${gabung([formatAngka(a.target ?? 0), satuan])}`
    }
    if (a.keterangan) return a.keterangan
    return a.tanda ? `Target ${a.tanda}` : 'Belum diisi'
  }

  const k = isian.kode
  if (a.jenis === 'jumlah' && typeof k === 'number') {
    const target = a.target ?? 0
    if (k === 0) return 'Tidak melakukan'
    if (k > target) {
      return `${gabung([formatAngka(k), satuan])}, lebih ${formatAngka(k - target)} dari target`
    }
    if (k === target) return `Sudah, ${gabung([formatAngka(k), satuan])}`
    return `${formatAngka(k)} dari ${gabung([formatAngka(target), satuan])}`
  }
  if (a.jenis === 'grup' && typeof k === 'object' && k !== null) {
    if (sama) {
      const isi = k as KodeGrup
      const ok = a.bagian.filter((b) => {
        const x = isi[b.id]
        if (x === 'ok') return true
        if (x && typeof x === 'object') {
          const p = b.pilihan.find((q) => q.id === x.p)
          return p?.nilai === 1 || p?.nilai === 'plus'
        }
        return false
      }).length
      return `${ok} dari ${gabung([a.bagian.length, (a.tanda ?? 'sudah').toLowerCase()])}`
    }
    return `${formatAngka(isian.jumlah ?? 0)} dari ${gabung([
      formatAngka(a.bagian.reduce((s, b) => s + b.bobot, 0)),
      satuan,
    ])}`
  }
  if (k === 'ok') return a.tanda ? `Sudah, ${a.tanda}` : 'Sudah'
  if (k === 'x') return 'Tidak melakukan'
  if (typeof k === 'object' && k !== null && 'p' in k) {
    const p = a.pilihan.find((x) => x.id === k.p)
    if (p) return p.nama
  }
  if (isian.status === 'penuh') return 'Sudah'
  if (isian.status === 'tidak') return 'Tidak melakukan'
  return 'Sebagian'
}

function satuSah(pilihan: Pilihan[], kode: unknown): kode is KodeSatu {
  if (kode === 'ok' || kode === 'x') return true
  if (!kode || typeof kode !== 'object' || Array.isArray(kode)) return false
  const o = kode as Record<string, unknown>
  return (
    Object.keys(o).length === 1 &&
    typeof o.p === 'string' &&
    pilihan.some((p) => p.id === o.p)
  )
}

export function kodeSah(a: Amalan, kode: unknown): kode is KodeIsian {
  if (a.jenis === 'satu') return satuSah(a.pilihan, kode)
  if (a.jenis === 'jumlah') {
    return (
      typeof kode === 'number' &&
      Number.isFinite(kode) &&
      kode >= 0 &&
      kode <= 100_000
    )
  }
  if (a.jenis === 'grup') {
    if (!kode || typeof kode !== 'object' || Array.isArray(kode)) return false
    const entri = Object.entries(kode)
    return (
      entri.length > 0 &&
      entri.every(([id, nilai]) => {
        const b = a.bagian.find((x) => x.id === id)
        return b !== undefined && satuSah(b.pilihan, nilai)
      })
    )
  }
  return false
}

export function buatIsian(a: Amalan, hari: string, kode: KodeIsian): Isian {
  const nilai = Math.round(nilaiIsian(a, kode) * 1000) / 1000
  return {
    amalanId: a.id,
    hari,
    kode,
    nilai,
    status: statusIsian(nilai),
    plus: plusIsian(a, kode),
    jumlah: jumlahIsian(a, kode),
  }
}

export function ketukAmalan(a: Amalan, isian?: Isian): KodeIsian | null {
  if (isian?.status === 'penuh') return null
  if (a.jenis === 'jumlah') return a.target ?? 0
  if (a.jenis === 'grup') {
    return Object.fromEntries(a.bagian.map((b) => [b.id, 'ok' as const]))
  }
  return 'ok'
}

export function kunciPeriode(
  a: Pick<Amalan, 'jenis'>,
  hari: string,
  geserBulan: GeserBulan,
): string {
  return a.jenis === 'bulanan'
    ? kunciBulan(hijriah(hari, { geserBulan }))
    : kunciPekan(hari)
}

export function sebutanHost(host: DataHariIni['host']): string {
  const daftar = [
    ...new Set(
      host
        .filter((h) => !h.saya)
        .map((h) => {
          const s = h.sebutan || 'host'
          return /^[A-Z]{2,}$/.test(s) ? s : s.toLowerCase()
        }),
    ),
  ]
  if (daftar.length === 0) return 'host'
  if (daftar.length === 1) return daftar[0]!
  return `${daftar.slice(0, -1).join(', ')} dan ${daftar[daftar.length - 1]}`
}

export function awalKapital(teks: string): string {
  return teks.charAt(0).toUpperCase() + teks.slice(1)
}

export function labelPendekHijriah(
  hari: string,
  geserBulan: GeserBulan,
): string {
  const h = hijriah(hari, { geserBulan })
  return `${h.tanggal} ${namaBulan(h.bulan)}`
}

export function samaKode(
  a: KodeIsian | null | undefined,
  b: KodeIsian | null | undefined,
): boolean {
  if (a == null || b == null) return a == null && b == null
  if (typeof a === 'object' && typeof b === 'object') {
    const x = a as Record<string, unknown>
    const y = b as Record<string, unknown>
    const kx = Object.keys(x)
    return (
      kx.length === Object.keys(y).length &&
      kx.every((k) => k in y && samaKode(x[k] as KodeIsian, y[k] as KodeIsian))
    )
  }
  return a === b
}

export function isiGrup(
  a: Pick<Amalan, 'jenis'>,
  kode: KodeIsian | null | undefined,
): KodeGrup {
  if (a.jenis === 'grup' && kode && typeof kode === 'object') {
    return kode as KodeGrup
  }
  return {}
}

export function ubahBagian(
  a: Pick<Amalan, 'jenis'>,
  kode: KodeIsian | null | undefined,
  bagianId: string,
  nilai: KodeSatu | null,
): KodeGrup | null {
  const hasil: KodeGrup = { ...isiGrup(a, kode) }
  if (nilai === null) delete hasil[bagianId]
  else hasil[bagianId] = nilai
  return Object.keys(hasil).length ? hasil : null
}

export function hitungPekan(
  isian: Isian[],
  amalanId: string,
  hari: string,
  hariIni: string,
): number {
  const awal = kunciPekan(hari)
  const akhir = tambahHari(awal, 6)
  return isian.filter(
    (i) =>
      i.amalanId === amalanId &&
      i.hari >= awal &&
      i.hari <= akhir &&
      i.hari <= hariIni &&
      i.status === 'penuh',
  ).length
}

export function totalBulan(
  data: Pick<DataHariIni, 'isian' | 'udzur' | 'halaqah'>,
  a: Amalan,
  hari: string,
  hariIni: string,
): number {
  const { awal, akhir } = hariBulan(hari, data.halaqah.geserBulan)
  return data.isian
    .filter(
      (i) =>
        i.amalanId === a.id &&
        i.hari >= awal &&
        i.hari <= akhir &&
        i.hari <= hariIni &&
        !(a.gugurSaatUdzur && data.udzur.includes(i.hari)),
    )
    .reduce((s, i) => s + (i.jumlah ?? 0), 0)
}

export function tautanHariIni(
  halaqahId: string,
  hari?: string,
  hariIni?: string,
): string {
  const p = new URLSearchParams({ halaqah: halaqahId })
  if (hari && hari !== hariIni) p.set('hari', hari)
  return `/hari-ini?${p.toString()}`
}

export type CatatanHari = Pick<DataHariIni, 'isian' | 'periode' | 'udzur'>

export type PerubahanCatatan =
  | { jenis: 'isian'; amalanId: string; hari: string; nilai: Isian | null }
  | { jenis: 'periode'; amalanId: string; kunci: string; angka: number }
  | { jenis: 'udzur'; hari: string; aktif: boolean }

export function ambilCatatan(data: CatatanHari): CatatanHari {
  return { isian: data.isian, periode: data.periode, udzur: data.udzur }
}

export function kunciCatatan(p: PerubahanCatatan): string {
  if (p.jenis === 'isian') return `isian:${p.amalanId}:${p.hari}`
  if (p.jenis === 'periode') return `periode:${p.amalanId}:${p.kunci}`
  return `udzur:${p.hari}`
}

export function terapkanCatatan(
  c: CatatanHari,
  p: PerubahanCatatan,
): CatatanHari {
  if (p.jenis === 'isian') {
    const lain = c.isian.filter(
      (i) => !(i.amalanId === p.amalanId && i.hari === p.hari),
    )
    return { ...c, isian: p.nilai ? [...lain, p.nilai] : lain }
  }
  if (p.jenis === 'periode') {
    return {
      ...c,
      periode: [
        ...c.periode.filter(
          (i) => !(i.amalanId === p.amalanId && i.kunci === p.kunci),
        ),
        { amalanId: p.amalanId, kunci: p.kunci, angka: p.angka },
      ],
    }
  }
  const lain = c.udzur.filter((d) => d !== p.hari)
  return { ...c, udzur: p.aktif ? [...lain, p.hari] : lain }
}

export function ambilNilaiCatatan(
  c: CatatanHari,
  p: PerubahanCatatan,
): PerubahanCatatan {
  if (p.jenis === 'isian') {
    return {
      ...p,
      nilai:
        c.isian.find((i) => i.amalanId === p.amalanId && i.hari === p.hari) ??
        null,
    }
  }
  if (p.jenis === 'periode') {
    return {
      ...p,
      angka:
        c.periode.find((i) => i.amalanId === p.amalanId && i.kunci === p.kunci)
          ?.angka ?? 0,
    }
  }
  return { ...p, aktif: c.udzur.includes(p.hari) }
}
