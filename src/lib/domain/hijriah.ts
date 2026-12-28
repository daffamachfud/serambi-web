import { tambahHari } from './waktu'
import type { TanggalHijriah } from './types'

const FMT = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
})

export const NAMA_BULAN = [
  'Muharram',
  'Safar',
  'Rabiul Awal',
  'Rabiul Akhir',
  'Jumadil Awal',
  'Jumadil Akhir',
  'Rajab',
  'Syakban',
  'Ramadhan',
  'Syawal',
  'Zulkaidah',
  'Zulhijah',
] as const

// Geser awal bulan per kunci bulan, contoh { '1448-09': 1 } berarti 1 Ramadhan
// 1448 jatuh satu hari setelah acuan. Bulan yang tidak ada di sini mengikuti acuan.
export type GeserBulan = Readonly<Record<string, number>>

export function kunciBulan(h: {
  tahun: number
  bulan: number
  tanggal?: number
}): string {
  return `${h.tahun}-${String(h.bulan).padStart(2, '0')}`
}

function acuan(hari: string): TanggalHijriah {
  const p = FMT.formatToParts(new Date(`${hari}T12:00:00Z`))
  const ambil = (t: Intl.DateTimeFormatPartTypes) =>
    Number(p.find((x) => x.type === t)?.value)
  return { tahun: ambil('year'), bulan: ambil('month'), tanggal: ambil('day') }
}

function selisihHari(dari: string, sampai: string): number {
  return Math.round(
    (Date.parse(`${sampai}T12:00:00Z`) - Date.parse(`${dari}T12:00:00Z`)) /
      86_400_000,
  )
}

export function hijriah(
  hari: string,
  halaqah: { geserBulan: GeserBulan },
): TanggalHijriah {
  const h = acuan(hari)
  if (Object.keys(halaqah.geserBulan).length === 0) return h

  // Geser paling jauh 2 hari, jadi cukup periksa bulan ini dan tetangganya.
  const awal = tambahHari(hari, 1 - h.tanggal)
  const berikut = tambahHari(awal, 32)
  for (const d of [berikut, hari, tambahHari(awal, -1)]) {
    const b = acuan(d)
    const mulai = tambahHari(
      d,
      1 - b.tanggal + (halaqah.geserBulan[kunciBulan(b)] ?? 0),
    )
    if (hari >= mulai) {
      return {
        tahun: b.tahun,
        bulan: b.bulan,
        tanggal: selisihHari(mulai, hari) + 1,
      }
    }
  }
  return h
}

export type AwalBulan = {
  kunci: string
  tahun: number
  bulan: number
  acuan: string
  mulai: string
  panjang: number
}

// Bulan yang sedang berjalan dan bulan-bulan sesudahnya.
export function daftarBulan(
  hari: string,
  geserBulan: GeserBulan,
  jumlah: number,
): AwalBulan[] {
  const geser = (h: TanggalHijriah) => geserBulan[kunciBulan(h)] ?? 0
  let kini = hijriah(hari, { geserBulan })
  let awal = tambahHari(hari, 1 - kini.tanggal - geser(kini))
  const hasil: AwalBulan[] = []
  for (let i = 0; i < jumlah; i++) {
    const d = tambahHari(awal, 32)
    const berikut = acuan(d)
    const awalBerikut = tambahHari(d, 1 - berikut.tanggal)
    const mulai = tambahHari(awal, geser(kini))
    hasil.push({
      kunci: kunciBulan(kini),
      tahun: kini.tahun,
      bulan: kini.bulan,
      acuan: awal,
      mulai,
      panjang: selisihHari(mulai, tambahHari(awalBerikut, geser(berikut))),
    })
    kini = berikut
    awal = awalBerikut
  }
  return hasil
}

export function namaBulan(bulan: number): string {
  return NAMA_BULAN[bulan - 1] ?? ''
}

export function labelHijriah(h: TanggalHijriah): string {
  return `${h.tanggal} ${namaBulan(h.bulan)} ${h.tahun}`
}
