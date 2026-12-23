export function pathBulan(tanggal: number, r: number): string {
  const a = Math.min(27.4, Math.max(2.2, tanggal + 0.3))
  const f = Math.cos((2 * Math.PI * a) / 29.53)
  const x = r * Math.abs(f)
  const naik = a < 14.77
  if (f < -0.985) {
    return `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${r} ${r} 0 0 1 0 ${-r}Z`
  }
  const sapu = naik ? (f > 0 ? 0 : 1) : f > 0 ? 1 : 0
  return `M0 ${-r}A${r} ${r} 0 0 ${naik ? 1 : 0} 0 ${r}A${x.toFixed(2)} ${r} 0 0 ${sapu} 0 ${-r}Z`
}
