'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { contohAkhwat, contohCampur, contohIkhwan } from '@/data/contoh-amalan'
import { bacaProfil } from '@/lib/auth/profil'
import { bacaSesi } from '@/lib/auth/sesi'
import { GalatHalaqah, rpcHalaqah } from '@/lib/db/halaqah'
import {
  kotaHalaqah,
  sesuaiHalaqah,
  tujuanUndangan,
} from '@/lib/domain/halaqah'
import { profilLengkap } from '@/lib/domain/profil'

export type HasilHalaqah =
  { ok: true; id?: string } | { ok: false; pesan: string }

const idSchema = z.uuid()
const tokenSchema = z.string().regex(/^[A-Za-z0-9_-]{16,128}$/)

const buatSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(2, 'Nama halaqah harus 2 sampai 80 karakter')
    .max(80, 'Nama halaqah harus 2 sampai 80 karakter'),
  untuk: z.enum(['ikhwan', 'akhwat', 'campur']),
  tampil: z.enum(['tertutup', 'tersembunyi']),
  awal: z.union([
    z.literal('contoh'),
    z.literal('kosong'),
    z.templateLiteral(['salin:', z.uuid()]),
  ]),
  ikutMengisi: z.boolean(),
  sebutan: z.string().trim().max(40),
  kota: z.string(),
  lokasi: z.string().trim().max(120),
  jadwal: z.string().trim().max(80),
  tempat: z.string().trim().max(120),
})

export type MasukanHalaqah = z.input<typeof buatSchema>

async function jalankan(kerja: () => Promise<unknown>): Promise<HasilHalaqah> {
  const profil = await bacaProfil()
  if (!profilLengkap(profil)) {
    return { ok: false, pesan: 'Masuk dan lengkapi profil kamu dulu' }
  }
  try {
    const hasil = await kerja()
    revalidatePath('/', 'layout')
    return typeof hasil === 'string' ? { ok: true, id: hasil } : { ok: true }
  } catch (error) {
    return {
      ok: false,
      pesan:
        error instanceof GalatHalaqah
          ? error.message
          : 'Perubahan belum tersimpan. Coba lagi.',
    }
  }
}

const tidakSah = {
  ok: false as const,
  pesan: 'Isian belum benar. Periksa lagi lalu coba sekali lagi.',
}

export async function buatHalaqah(
  input: MasukanHalaqah,
): Promise<HasilHalaqah> {
  const p = buatSchema.safeParse(input)
  if (!p.success) {
    return {
      ok: false,
      pesan: p.error.issues[0]?.message.startsWith('Nama halaqah')
        ? p.error.issues[0].message
        : tidakSah.pesan,
    }
  }
  const d = p.data
  const kota = kotaHalaqah.find((k) => k.id === d.kota)
  if (!kota) return { ok: false, pesan: 'Pilih kota halaqah kamu' }

  const profil = await bacaProfil()
  if (!profilLengkap(profil)) {
    return { ok: false, pesan: 'Masuk dan lengkapi profil kamu dulu' }
  }
  if (!sesuaiHalaqah(profil.jenis, d.untuk)) {
    return {
      ok: false,
      pesan: 'Jenis akun kamu tidak sesuai dengan halaqah ini',
    }
  }

  const daftar =
    d.untuk === 'ikhwan'
      ? contohIkhwan
      : d.untuk === 'akhwat'
        ? contohAkhwat
        : contohCampur

  const lokasi =
    d.lokasi && d.lokasi.toLowerCase() !== kota.nama.toLowerCase()
      ? `${d.lokasi}, ${kota.nama}`
      : kota.nama

  return jalankan(() =>
    rpcHalaqah<string>('buat_halaqah', {
      p: {
        nama: d.nama,
        untuk: d.untuk,
        tampil: d.tampil,
        awal: d.awal,
        ikutMengisi: d.ikutMengisi,
        sebutan: d.sebutan,
        lokasi,
        jadwal: d.jadwal,
        tempat: d.tempat,
        lat: kota.lat,
        lng: kota.lng,
        zonaWaktu: kota.zona,
        ...(d.awal === 'contoh' ? { daftar } : {}),
      },
    }),
  )
}

export async function mintaGabung(
  id: string,
  pesan: string,
): Promise<HasilHalaqah> {
  const p = z
    .object({ id: idSchema, pesan: z.string().trim().max(300) })
    .safeParse({ id, pesan })
  if (!p.success) {
    return {
      ok: false,
      pesan: 'Periksa lagi pesan kenalan kamu, maksimal 300 karakter',
    }
  }
  return jalankan(() =>
    rpcHalaqah('minta_gabung', { hid: p.data.id, pesan: p.data.pesan }),
  )
}

export async function batalkanPermintaan(id: string): Promise<HasilHalaqah> {
  const p = idSchema.safeParse(id)
  if (!p.success) return tidakSah
  return jalankan(() => rpcHalaqah('batalkan_permintaan', { gid: p.data }))
}

export async function putuskanPermintaan(
  id: string,
  terima: boolean,
): Promise<HasilHalaqah> {
  const p = z
    .object({ id: idSchema, terima: z.boolean() })
    .safeParse({ id, terima })
  if (!p.success) return tidakSah
  return jalankan(() =>
    rpcHalaqah('putuskan_permintaan', {
      gid: p.data.id,
      terima: p.data.terima,
    }),
  )
}

export async function buatUndangan(
  id: string,
  peran: 'anggota' | 'host',
): Promise<HasilHalaqah> {
  const p = z
    .object({ id: idSchema, peran: z.enum(['anggota', 'host']) })
    .safeParse({ id, peran })
  if (!p.success) return tidakSah
  return jalankan(() =>
    rpcHalaqah<string>('buat_undangan', {
      hid: p.data.id,
      peran_baru: p.data.peran,
    }),
  )
}

export async function matikanUndangan(id: string): Promise<HasilHalaqah> {
  const p = idSchema.safeParse(id)
  if (!p.success) return tidakSah
  return jalankan(() =>
    rpcHalaqah('matikan_undangan', { uid_undangan: p.data }),
  )
}

export async function gabungUndangan(token: string): Promise<HasilHalaqah> {
  const p = tokenSchema.safeParse(token)
  if (!p.success) return tidakSah
  return jalankan(() => rpcHalaqah<string>('gabung_undangan', { kode: p.data }))
}

export async function keluarHalaqah(id: string): Promise<HasilHalaqah> {
  const p = idSchema.safeParse(id)
  if (!p.success) return tidakSah
  return jalankan(() => rpcHalaqah('keluar_halaqah', { hid: p.data }))
}

export async function masukLewatUndangan(form: FormData) {
  const p = z
    .object({ token: tokenSchema })
    .safeParse({ token: form.get('token') })
  if (!p.success) redirect('/masuk')

  const tujuan = tujuanUndangan(`/u/${p.data.token}`)
  if (!tujuan) redirect('/masuk')

  const sesi = await bacaSesi()
  const jar = await cookies()
  jar.set('serambi_undangan', tujuan, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60,
  })
  if (!sesi) redirect('/masuk')
  redirect('/lengkapi')
}
