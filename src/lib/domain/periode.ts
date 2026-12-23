import { awalPekan } from './waktu'
import type { TanggalHijriah } from './types'

export function kunciPekan(hari: string): string {
  return awalPekan(hari)
}

export function kunciBulan(h: TanggalHijriah): string {
  return `${h.tahun}-${String(h.bulan).padStart(2, '0')}`
}
