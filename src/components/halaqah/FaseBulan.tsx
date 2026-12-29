import { pathBulan } from '@/lib/domain/bulan'

export function FaseBulan({
  tanggal,
  r,
  terang = 'var(--nyala)',
  gelap = 'var(--redup)',
}: {
  tanggal: number
  r: number
  terang?: string
  gelap?: string
}) {
  return (
    <g aria-hidden>
      <circle r={r} fill={gelap} />
      <path d={pathBulan(tanggal, r)} fill={terang} />
    </g>
  )
}
