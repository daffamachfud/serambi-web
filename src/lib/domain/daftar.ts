import type { Amalan, DaftarAmalan } from './types'

export function daftarAktif(
  daftar: DaftarAmalan[],
  bulanHijriah: number,
): DaftarAmalan {
  const musiman = daftar.find((d) => d.bulanHijriah === bulanHijriah)
  if (musiman) return musiman
  const harian = daftar.find((d) => d.bulanHijriah === null)
  if (!harian) {
    throw new Error('Daftar harian tidak ditemukan')
  }
  return harian
}

export function amalanHarian(amalan: Amalan[]): Amalan[] {
  return amalan.filter(
    (a) =>
      a.aktif &&
      (a.jenis === 'satu' || a.jenis === 'grup' || a.jenis === 'jumlah'),
  )
}

export function amalanDihitung(amalan: Amalan[], udzur: boolean): Amalan[] {
  return amalanHarian(amalan).filter((a) => {
    if (a.targetSepekan) return false
    if (udzur && a.gugurSaatUdzur) return false
    return true
  })
}
