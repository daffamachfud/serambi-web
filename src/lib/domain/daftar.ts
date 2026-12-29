import type { Amalan, DaftarAmalan, MasaBerlaku } from './types'

export function berlakuPada(x: MasaBerlaku, hari: string): boolean {
  return (!x.mulai || hari >= x.mulai) && (!x.selesai || hari < x.selesai)
}

export function amalanBerlaku(
  a: MasaBerlaku & Pick<Amalan, 'aktif'>,
  hari: string,
): boolean {
  return (a.aktif || Boolean(a.selesai)) && berlakuPada(a, hari)
}

export function daftarAktif<T extends DaftarAmalan>(
  daftar: T[],
  bulanHijriah: number,
  hari?: string,
): T {
  const musiman = daftar.find(
    (d) =>
      d.bulanHijriah === bulanHijriah &&
      (hari ? berlakuPada(d, hari) : !d.selesai),
  )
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
