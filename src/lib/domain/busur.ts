export function segmenBusur(nilai: number[]) {
  const daftar = nilai.length ? nilai : [0]
  const n = daftar.length
  const celah = n > 12 ? 2.2 : 3.4
  const rentang = (180 - celah * (n - 1)) / n
  const titik = (derajat: number) => {
    const rad = (derajat * Math.PI) / 180
    return `${(179 + 148 * Math.cos(rad)).toFixed(2)} ${(160 - 148 * Math.sin(rad)).toFixed(2)}`
  }
  return daftar.map((v, i) => {
    const awal = 180 - i * (rentang + celah)
    const akhir = awal - rentang
    return {
      d: `M${titik(awal)}A148 148 0 0 1 ${titik(akhir)}`,
      nilai: Math.max(0, Math.min(1, v)),
    }
  })
}
