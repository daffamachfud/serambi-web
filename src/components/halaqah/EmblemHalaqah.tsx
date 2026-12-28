import { Row } from '@/components/ui/Row'
import type { RingkasHalaqah } from '@/lib/domain/halaqah'

const daftarPalet = new Set([
  'navy',
  'haizum',
  'rahmah',
  'azzahra',
  'alfajr',
  'arrayyan',
])

export function warnaPalet(palet: string) {
  const p = daftarPalet.has(palet) ? palet : 'navy'
  return {
    d: `var(--${p}-d)`,
    l: `var(--${p}-l)`,
    m: `var(--${p}-m)`,
  }
}

export function EmblemHalaqah({
  nama,
  palet,
  ukuran = 44,
  terbalik = false,
}: {
  nama: string
  palet: string
  ukuran?: number
  terbalik?: boolean
}) {
  const p = warnaPalet(palet)
  const inisial = nama
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0]?.toUpperCase() ?? '')
    .join('')
  const bawah = Math.round(ukuran * 0.16)
  const atas = terbalik ? p.l : p.d
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center font-bold"
      style={{
        width: ukuran,
        height: ukuran,
        paddingBottom: bawah,
        borderRadius: Math.round(ukuran * 0.27),
        background: `linear-gradient(to top, ${p.m} ${bawah}px, ${atas} ${bawah}px)`,
        color: terbalik ? p.d : 'var(--palet-teks)',
        fontSize: Math.round(ukuran * 0.366),
      }}
    >
      {inisial}
    </span>
  )
}

export function BarisHalaqah({
  h,
  subjudul,
  nilai,
}: {
  h: RingkasHalaqah
  subjudul?: string
  nilai?: string
}) {
  return (
    <Row
      href={`/halaqah/${h.id}`}
      judul={h.nama}
      subjudul={subjudul}
      nilai={nilai}
      kiri={<EmblemHalaqah nama={h.nama} palet={h.palet} />}
      chevron
    />
  )
}
