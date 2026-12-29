import { createHash, timingSafeEqual } from 'node:crypto'
import { connection } from 'next/server'
import { penyimpanPengingat } from '@/lib/db/pengingat'
import {
  alamatAplikasi,
  emailPengingatSiap,
  kirimEmailPengingat,
} from '@/lib/email/pengingat'
import { supabaseSiap } from '@/lib/supabase/env'
import { jalankanPengingat } from '@/server/pengingat'

export const maxDuration = 60

function sama(a: string, b: string): boolean {
  return timingSafeEqual(
    createHash('sha256').update(a).digest(),
    createHash('sha256').update(b).digest(),
  )
}

function balas(isi: Record<string, unknown>, status = 200) {
  return Response.json(isi, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })
}

async function proses(request: Request) {
  await connection()
  const rahasia = process.env.CRON_SECRET?.trim() ?? ''
  const auth = request.headers.get('authorization') ?? ''
  if (rahasia.length < 32 || !sama(auth, `Bearer ${rahasia}`)) {
    return balas({ pesan: 'Akses ditolak' }, 401)
  }
  if (process.env.PENGINGAT_EMAIL_AKTIF !== '1') {
    return balas({ pesan: 'Pengingat email otomatis belum diaktifkan' })
  }
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') {
    return balas({ pesan: 'Pengingat email otomatis berjalan di produksi' })
  }
  if (!supabaseSiap() || !emailPengingatSiap()) {
    return balas({ pesan: 'Pengingat email belum diatur' }, 503)
  }

  const angka = Number(process.env.PENGINGAT_BATAS_HARIAN ?? '60')
  const batas =
    Number.isInteger(angka) && angka >= 0 && angka <= 10000 ? angka : 60

  try {
    const hasil = await jalankanPengingat({
      sekarang: new Date(),
      alamat: alamatAplikasi(),
      simpan: penyimpanPengingat(rahasia, batas),
      kirim: kirimEmailPengingat,
      jeda: () => new Promise((r) => setTimeout(r, 550)),
    })
    return balas(hasil)
  } catch {
    return balas({ pesan: 'Pengingat belum bisa diproses' }, 500)
  }
}

export async function GET(request: Request) {
  return proses(request)
}

export async function POST(request: Request) {
  return proses(request)
}
