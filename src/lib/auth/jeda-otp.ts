export const JEDA_KIRIM_ULANG = 60

export function sisaJeda(
  kirimPada: number | undefined,
  sekarang: number,
  jeda = JEDA_KIRIM_ULANG,
): number {
  if (!kirimPada) return 0
  const sisa = Math.ceil((kirimPada + jeda * 1000 - sekarang) / 1000)
  return sisa > 0 ? sisa : 0
}

export function sisaDariPesanAuth(pesan: string): number | null {
  const cocok = pesan.match(/after (\d+) seconds?/i)
  if (!cocok) return null
  const detik = Number(cocok[1])
  return Number.isFinite(detik) && detik > 0 ? detik : null
}
