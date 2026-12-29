import {
  formatAngka,
  hariBulan,
  ringkasHari,
  tanggalSah,
  type DataHariIni,
  type Isian,
} from './hari-ini'
import { hijriah, type GeserBulan } from './hijriah'
import { kunciBulan, kunciPekan } from './periode'
import { mulaiIkut, rataRata, type BarisTabel, type Sel } from './rekap'
import type { Amalan } from './types'
import { tambahHari } from './waktu'

export type DataRaport = Pick<
  DataHariIni,
  'halaqah' | 'daftar' | 'isian' | 'periode' | 'udzur'
> & {
  bergabungPada: string | null
  hariIni: string
}

export const TAMPILAN = ['hari', 'pekan', 'bulan', 'tahun'] as const
export type Tampilan = (typeof TAMPILAN)[number]

export function pilihTampilan(nilai: unknown): Tampilan {
  return TAMPILAN.find((t) => t === nilai) ?? 'bulan'
}

export type HariRaport = {
  hari: string
  // Null berarti tidak ikut rata-rata.
  skor: number | null
  mendatang: boolean
  belumIkut: boolean
  terisi: boolean
  udzur: boolean
  terpenuhi: number
  dihitung: number
  amalan: { amalan: Amalan; isian?: Isian; gugur: boolean }[]
}

export function hariRaport(data: DataRaport, hari: string[]): HariRaport[] {
  const mulai = mulaiIkut(data, data.halaqah)
  const perHari = new Map<string, Isian[]>()
  for (const i of data.isian) {
    const isi = perHari.get(i.hari)
    if (isi) isi.push(i)
    else perHari.set(i.hari, [i])
  }
  return hari.map((h) => {
    const isian = perHari.get(h) ?? []
    const r = ringkasHari({ ...data, isian }, h)
    const terisi = isian.length > 0
    const mendatang = h > data.hariIni
    const belumIkut = !terisi && mulai !== null && h < mulai
    return {
      hari: h,
      skor: mendatang || belumIkut ? null : r.skor,
      mendatang,
      belumIkut,
      terisi,
      udzur: r.udzur,
      terpenuhi: r.terpenuhi,
      dihitung: r.items.length,
      amalan: r.harian.map((amalan) => ({
        amalan,
        isian: isian.find((i) => i.amalanId === amalan.id),
        gugur: r.udzur && amalan.gugurSaatUdzur,
      })),
    }
  })
}

export function ringkasPeriode(hari: HariRaport[]) {
  return {
    rata: rataRata(hari.map((h) => h.skor)),
    hariTerisi: hari.filter((h) => h.terisi && !h.mendatang).length,
    hariDihitung: hari.filter(
      (h) => !h.mendatang && (h.terisi || h.skor !== null),
    ).length,
  }
}

function urutanAmalan(hari: HariRaport[]): Amalan[] {
  const hasil = new Map<string, Amalan>()
  for (const h of [...hari].reverse()) {
    if (h.mendatang) continue
    for (const { amalan } of h.amalan) {
      if (!hasil.has(amalan.id)) hasil.set(amalan.id, amalan)
    }
  }
  return [...hasil.values()]
}

export function tabelRaport(hari: HariRaport[]): BarisTabel[] {
  return urutanAmalan(hari).map((a) => ({
    id: a.id,
    nama: a.nama,
    sel: hari.map((h): Sel => {
      const x = h.amalan.find((y) => y.amalan.id === a.id)
      let keadaan: Sel['keadaan'] = x?.isian?.status ?? 'kosong'
      if (!x || h.mendatang || h.belumIkut) keadaan = 'tiada'
      else if (x.gugur) keadaan = 'tidak-dihitung'
      return {
        hari: h.hari,
        keadaan,
        nilai: x?.isian?.nilai ?? 0,
        plus: x?.isian?.plus ?? false,
      }
    }),
  }))
}

export type RekapAmalan = {
  amalan: Amalan
  penuh: number
  sebagian: number
  tidak: number
  kosong: number
  plus: number
  hari: number
  rata: number
  total: number
}

// Amalan bertarget sepekan tidak masuk karena tidak dinilai per hari.
export function rekapAmalan(hari: HariRaport[]): RekapAmalan[] {
  const hasil: RekapAmalan[] = []
  for (const amalan of urutanAmalan(hari)) {
    if (amalan.targetSepekan) continue
    const r = { penuh: 0, sebagian: 0, tidak: 0, kosong: 0, plus: 0 }
    let jumlahHari = 0
    let nilai = 0
    let total = 0
    for (const h of hari) {
      if (h.mendatang || h.belumIkut) continue
      const x = h.amalan.find((y) => y.amalan.id === amalan.id)
      if (!x || x.gugur) continue
      jumlahHari++
      r[x.isian?.status ?? 'kosong']++
      if (x.isian?.plus) r.plus++
      nilai += x.isian?.nilai ?? 0
      total += x.isian?.jumlah ?? 0
    }
    if (jumlahHari === 0) continue
    hasil.push({
      amalan,
      ...r,
      hari: jumlahHari,
      rata: nilai / jumlahHari,
      total,
    })
  }
  return hasil
}

export function teksRekapAmalan(r: RekapAmalan): string {
  return [
    `Penuh ${r.penuh}`,
    `sebagian ${r.sebagian}`,
    `tidak ${r.tidak}`,
    ...(r.kosong ? [`kosong ${r.kosong}`] : []),
  ].join(', ')
}

export const satuDesimal = (n: number) => formatAngka(Math.round(n * 10) / 10)

export function angkaNyata(r: RekapAmalan): string | null {
  const a = r.amalan
  if (a.jenis === 'jumlah') {
    const satuan = a.satuan ? ` ${a.satuan}` : ''
    const juz =
      a.satuan === 'lembar' ? `, sekitar ${satuDesimal(r.total / 20)} juz` : ''
    return `Total ${formatAngka(r.total)}${satuan}${juz}`
  }
  if (a.jenis !== 'grup') return null
  const bobot = a.bagian.reduce((s, b) => s + b.bobot, 0)
  const label = a.bagian.every((b) => b.bobot === 1)
    ? (a.tanda ?? '').toLowerCase()
    : (a.satuan ?? '')
  return `Rata-rata ${satuDesimal(r.total / r.hari)} dari ${formatAngka(bobot)}${
    label ? ` ${label}` : ''
  } sehari`
}

// Selisih dalam poin persen, dihitung dari angka yang tampil di layar.
export function bedaPersen(
  kini: number | null,
  lalu: number | null,
): number | null {
  if (kini === null || lalu === null) return null
  return Math.round(kini * 100) - Math.round(lalu * 100)
}

export function selisihPersen(
  kini: number | null,
  lalu: number | null,
): string {
  const n = bedaPersen(kini, lalu)
  if (n === null) return '-'
  return `${n > 0 ? '+' : ''}${n}%`
}

export type BulanRaport = {
  kunci: string
  tahun: number
  bulan: number
  awal: string
  akhir: string
}

// Dari bulan berjalan mundur sampai bulan yang memuat `batas`.
export function bulanRaport(
  hariIni: string,
  batas: string,
  geserBulan: GeserBulan,
): BulanRaport[] {
  const hasil: BulanRaport[] = []
  let h = hariIni
  do {
    const { awal, akhir } = hariBulan(h, geserBulan)
    const { tahun, bulan } = hijriah(h, { geserBulan })
    hasil.push({
      kunci: kunciBulan({ tahun, bulan }),
      tahun,
      bulan,
      awal,
      akhir,
    })
    h = tambahHari(awal, -1)
  } while (h >= batas && hasil.length < 60)
  return hasil
}

// Hari pertama yang punya raport: isian pertama atau hari bergabung.
export function batasRaport(
  hariIni: string,
  isianPertama: string | null,
  mulai: string | null,
): string {
  return [hariIni, isianPertama, mulai]
    .filter((x) => x !== null)
    .reduce((a, b) => (a < b ? a : b))
}

export function pilihPekan(
  nilai: unknown,
  hariIni: string,
  batas: string,
): string {
  const kini = kunciPekan(hariIni)
  if (!tanggalSah(nilai)) return kini
  const p = kunciPekan(nilai)
  return p > kini || p < kunciPekan(batas) ? kini : p
}

export function rentangHari(dari: string, sampai: string): string[] {
  const hasil: string[] = []
  for (let h = dari; h <= sampai; h = tambahHari(h, 1)) hasil.push(h)
  return hasil
}

export function tautanRaport(
  halaqahId: string,
  tampil: Tampilan,
  periode?: string,
): string {
  const p = new URLSearchParams({ halaqah: halaqahId, tampil })
  if (periode) p.set('periode', periode)
  return `/raport?${p.toString()}`
}
