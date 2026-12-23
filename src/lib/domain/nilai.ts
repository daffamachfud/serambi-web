import type {
  Amalan,
  KodeGrup,
  KodeIsian,
  KodeSatu,
  Pilihan,
  StatusIsian,
} from './types'

export function nilaiSatu(pilihan: Pilihan[], kode: KodeSatu): number {
  if (kode === 'ok') return 1
  if (kode === 'x') return 0
  const p = pilihan.find((x) => x.id === kode.p)
  if (!p) return 0
  return p.nilai === 'plus' ? 1 : p.nilai
}

export function nilaiIsian(a: Amalan, kode: KodeIsian): number {
  if (a.jenis === 'satu') return nilaiSatu(a.pilihan, kode as KodeSatu)
  if (a.jenis === 'jumlah') {
    const target = a.target ?? 0
    if (target <= 0) return 0
    return Math.min(1, (kode as number) / target)
  }
  const total = a.bagian.reduce((s, b) => s + b.bobot, 0)
  if (total <= 0) return 0
  const isi = kode as KodeGrup
  return (
    a.bagian.reduce(
      (s, b) => s + b.bobot * (isi[b.id] ? nilaiSatu(b.pilihan, isi[b.id]) : 0),
      0,
    ) / total
  )
}

export function statusIsian(nilai: number): StatusIsian {
  if (nilai >= 1) return 'penuh'
  if (nilai <= 0) return 'tidak'
  return 'sebagian'
}

export function plusIsian(a: Amalan, kode: KodeIsian): boolean {
  if (a.jenis === 'satu') {
    if (kode === 'ok' || kode === 'x') return false
    const p = a.pilihan.find((x) => x.id === (kode as { p: string }).p)
    return p?.nilai === 'plus'
  }
  if (a.jenis === 'jumlah') {
    return typeof kode === 'number' && a.target != null && kode > a.target
  }
  if (a.jenis === 'grup') {
    const isi = kode as KodeGrup
    return a.bagian.some((b) => {
      const k = isi[b.id]
      if (!k || k === 'ok' || k === 'x') return false
      return b.pilihan.find((p) => p.id === k.p)?.nilai === 'plus'
    })
  }
  return false
}

export function jumlahIsian(a: Amalan, kode: KodeIsian): number | null {
  if (a.jenis === 'jumlah') return kode as number
  if (a.jenis !== 'grup') return null
  const isi = kode as KodeGrup
  return a.bagian.reduce((s, b) => {
    const k = isi[b.id]
    if (!k) return s
    return s + b.bobot * nilaiSatu(b.pilihan, k)
  }, 0)
}
