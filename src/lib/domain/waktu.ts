export const ZONA_JAKARTA = 'Asia/Jakarta'

export function tambahHari(hari: string, n: number): string {
  const d = new Date(`${hari}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export function tanggalDiZona(sekarang: Date, zonaWaktu: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: zonaWaktu,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(sekarang)
}

export function awalPekan(hari: string): string {
  const d = new Date(`${hari}T12:00:00Z`)
  const hariKe = d.getUTCDay()
  const mundur = hariKe === 0 ? 6 : hariKe - 1
  return tambahHari(hari, -mundur)
}
