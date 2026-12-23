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

export function hijriah(
  hari: string,
  halaqah: { geserHari: number },
): TanggalHijriah {
  const d = new Date(`${tambahHari(hari, halaqah.geserHari)}T12:00:00Z`)
  const p = FMT.formatToParts(d)
  const ambil = (t: Intl.DateTimeFormatPartTypes) =>
    Number(p.find((x) => x.type === t)?.value)
  return { tahun: ambil('year'), bulan: ambil('month'), tanggal: ambil('day') }
}

export function namaBulan(bulan: number): string {
  return NAMA_BULAN[bulan - 1] ?? ''
}

export function labelHijriah(h: TanggalHijriah): string {
  return `${h.tanggal} ${namaBulan(h.bulan)} ${h.tahun}`
}
