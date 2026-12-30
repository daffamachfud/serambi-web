import { hariAmalan } from './maghrib'
import { hijriah, labelHijriah } from './hijriah'
import { infoWaktu, type SuasanaLangit } from './hari-ini'

const LOKASI_MASUK = {
  lat: -6.9175,
  lng: 107.6191,
  zonaWaktu: 'Asia/Jakarta',
} as const

export type SuasanaMasuk = {
  langit: SuasanaLangit
  tanggal: number
  label: string
}

export function suasanaMasuk(sekarang: Date): SuasanaMasuk {
  const hari = hariAmalan(sekarang, LOKASI_MASUK)
  const h = hijriah(hari, { geserBulan: {} })
  const waktu = infoWaktu(sekarang, LOKASI_MASUK, h.bulan === 9, false)
  return {
    langit: waktu.langit,
    tanggal: h.tanggal,
    label: labelHijriah(h),
  }
}
