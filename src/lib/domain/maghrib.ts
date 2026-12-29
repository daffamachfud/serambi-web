import { tambahHari, tanggalDiZona } from './waktu'

export type LokasiHalaqah = {
  lat: number
  lng: number
  zonaWaktu: string
}

const RAD = Math.PI / 180
const HARI_MS = 86_400_000

function modulo(n: number, pembagi: number) {
  return ((n % pembagi) + pembagi) % pembagi
}

export function waktuMaghrib(lokasi: LokasiHalaqah, tanggal: string): Date {
  const tengah = Date.parse(`${tanggal}T12:00:00Z`) / HARI_MS + 2440587.5
  const n = Math.round(tengah - 2451545)
  const j = n - lokasi.lng / 360
  const m = modulo(357.5291 + 0.98560028 * j, 360)
  const c =
    1.9148 * Math.sin(m * RAD) +
    0.02 * Math.sin(2 * m * RAD) +
    0.0003 * Math.sin(3 * m * RAD)
  const lambda = modulo(m + c + 180 + 102.9372, 360)
  const transit =
    2451545 +
    j +
    0.0053 * Math.sin(m * RAD) -
    0.0069 * Math.sin(2 * lambda * RAD)
  const sinDelta = Math.sin(lambda * RAD) * Math.sin(23.4397 * RAD)
  const cosDelta = Math.cos(Math.asin(sinDelta))
  const cosOmega =
    (Math.sin(-0.833 * RAD) - Math.sin(lokasi.lat * RAD) * sinDelta) /
    (Math.cos(lokasi.lat * RAD) * cosDelta)
  const omega = Math.acos(Math.max(-1, Math.min(1, cosOmega))) / RAD
  return new Date(Math.round((transit + omega / 360 - 2440587.5) * HARI_MS))
}

export function hariAmalan(sekarang: Date, lokasi: LokasiHalaqah): string {
  const tanggal = tanggalDiZona(sekarang, lokasi.zonaWaktu)
  return sekarang.getTime() >= waktuMaghrib(lokasi, tanggal).getTime()
    ? tambahHari(tanggal, 1)
    : tanggal
}
