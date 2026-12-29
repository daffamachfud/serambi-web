import { pathBulan } from '@/lib/domain/bulan'
import { persen } from '@/lib/domain/rekap'
import type { Blok, JenisTeks, WarnaRewind } from '@/lib/domain/rewind'

export const TINTA = '#F5F1E8'

export const gayaTeks: Record<
  JenisTeks,
  { ukuran: number; tinggi: number; tebal: number; alfa: number }
> = {
  kecil: { ukuran: 17, tinggi: 22, tebal: 600, alfa: 0.8 },
  judul: { ukuran: 34, tinggi: 41, tebal: 800, alfa: 1 },
  nama: { ukuran: 28, tinggi: 34, tebal: 800, alfa: 1 },
  besar: { ukuran: 72, tinggi: 76, tebal: 800, alfa: 1 },
  label: { ukuran: 17, tinggi: 22, tebal: 600, alfa: 1 },
  teks: { ukuran: 17, tinggi: 22, tebal: 400, alfa: 0.9 },
}

// Ukuran logis 360 x 640, digambar tiga kali lipat menjadi 1080 x 1920.
const LEBAR = 360
const TINGGI = 640
const SKALA = 3
const TEPI = 28
const ATAS = 56
const BAWAH = 64
const TINGGI_BATANG = 38

function pecahBaris(
  ctx: CanvasRenderingContext2D,
  isi: string,
  lebar: number,
): string[] {
  const baris: string[] = []
  let kini = ''
  for (const kata of isi.split(/\s+/)) {
    const coba = kini ? `${kini} ${kata}` : kata
    if (kini && ctx.measureText(coba).width > lebar) {
      baris.push(kini)
      kini = kata
    } else {
      kini = coba
    }
  }
  return [...baris, kini]
}

function potong(ctx: CanvasRenderingContext2D, isi: string, lebar: number) {
  if (ctx.measureText(isi).width <= lebar) return isi
  let hasil = isi
  while (hasil && ctx.measureText(`${hasil}...`).width > lebar) {
    hasil = hasil.slice(0, -1)
  }
  return `${hasil.trimEnd()}...`
}

function susun(
  ctx: CanvasRenderingContext2D,
  blok: Blok[],
  warna: WarnaRewind,
  keluarga: string,
  gambar: boolean,
): number {
  const lebar = LEBAR - TEPI * 2
  let y = 0
  for (const b of blok) {
    if (b.jenis === 'jarak') {
      y += b.tinggi
      continue
    }
    if (b.jenis === 'batang') {
      if (gambar) {
        ctx.font = `400 13px ${keluarga}`
        ctx.globalAlpha = 1
        ctx.fillStyle = TINTA
        ctx.fillText(potong(ctx, b.nama, lebar - 50), 0, y + 13)
        ctx.textAlign = 'right'
        ctx.fillText(persen(b.nilai), lebar, y + 13)
        ctx.textAlign = 'left'
        ctx.globalAlpha = 0.18
        ctx.fillRect(0, y + 22, lebar, 6)
        ctx.globalAlpha = 1
        ctx.fillStyle = warna.terang
        ctx.fillRect(0, y + 22, lebar * Math.min(1, b.nilai), 6)
      }
      y += TINGGI_BATANG
      continue
    }
    const g = gayaTeks[b.jenis]
    ctx.font = `${g.tebal} ${g.ukuran}px ${keluarga}`
    for (const baris of pecahBaris(ctx, b.isi, lebar)) {
      if (gambar) {
        ctx.globalAlpha = g.alfa
        ctx.fillStyle = TINTA
        ctx.fillText(baris, 0, y + (g.tinggi + g.ukuran * 0.7) / 2)
      }
      y += g.tinggi
    }
  }
  return y
}

export async function gambarRewind(
  blok: Blok[],
  warna: WarnaRewind,
  tanggalBulan: number,
  alfaBulan: number,
): Promise<Blob> {
  await document.fonts.ready
  const keluarga = getComputedStyle(document.body).fontFamily
  const kanvas = document.createElement('canvas')
  kanvas.width = LEBAR * SKALA
  kanvas.height = TINGGI * SKALA
  const ctx = kanvas.getContext('2d')
  if (!ctx) throw new Error('Kanvas tidak tersedia')
  ctx.scale(SKALA, SKALA)
  ctx.fillStyle = warna.latar
  ctx.fillRect(0, 0, LEBAR, TINGGI)

  ctx.save()
  ctx.translate(LEBAR - 60, TINGGI - 180)
  ctx.globalAlpha = alfaBulan
  ctx.fillStyle = warna.gelap
  ctx.beginPath()
  ctx.arc(0, 0, 120, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = warna.terang
  ctx.fill(new Path2D(pathBulan(tanggalBulan, 120)))
  ctx.restore()

  const tinggi = susun(ctx, blok, warna, keluarga, false)
  const kecil = Math.min(1, (TINGGI - ATAS - BAWAH) / tinggi)
  ctx.save()
  ctx.translate(TEPI, ATAS)
  ctx.scale(kecil, kecil)
  susun(ctx, blok, warna, keluarga, true)
  ctx.restore()

  ctx.globalAlpha = 0.9
  ctx.fillStyle = TINTA
  ctx.font = `600 13px ${keluarga}`
  ctx.fillText('Serambi Halaqah', TEPI, TINGGI - 32)
  ctx.globalAlpha = 1
  ctx.fillStyle = warna.gelap
  ctx.fillRect(0, TINGGI - 12, LEBAR, 12)

  return new Promise((selesai, gagal) =>
    kanvas.toBlob(
      (b) => (b ? selesai(b) : gagal(new Error('Gambar gagal dibuat'))),
      'image/png',
    ),
  )
}
