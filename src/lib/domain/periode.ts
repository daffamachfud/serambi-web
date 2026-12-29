import { awalPekan } from './waktu'

export { kunciBulan } from './hijriah'

export function kunciPekan(hari: string): string {
  return awalPekan(hari)
}
