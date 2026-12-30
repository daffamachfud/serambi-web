'use server'

import { revalidatePath } from 'next/cache'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { after } from 'next/server'
import { z } from 'zod'
import { contohUntuk } from '@/data/contoh-untuk'
import { bacaProfil } from '@/lib/auth/profil'
import { bacaSesi } from '@/lib/auth/sesi'
import {
  GalatHalaqah,
  rpcHalaqah,
  tulisPengaturan,
  tulisPeranSaya,
} from '@/lib/db/halaqah'
import {
  kotaHalaqah,
  sesuaiHalaqah,
  tujuanUndangan,
} from '@/lib/domain/halaqah'
import type { KabarDiterima } from '@/lib/domain/kabar'
import { kirimEmailDiterima } from '@/lib/email/kabar'
import { ACUAN, susunLokasi } from '@/lib/domain/pengaturan'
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

  const daftar = contohUntuk[d.untuk]

  const lokasi = susunLokasi(d.lokasi, kota.nama)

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
  return jalankan(async () => {
    await rpcHalaqah('putuskan_permintaan', {
      gid: p.data.id,
      terima: p.data.terima,
    })
    if (!p.data.terima) return
    try {
      const kabar = await rpcHalaqah<KabarDiterima | null>('kabar_diterima', {
        gid: p.data.id,
      })
      if (kabar) {
        after(() => kirimEmailDiterima(kabar, p.data.id).catch(() => undefined))
      }
    } catch {
      // Keanggotaan sudah tersimpan, email boleh menyusul.
    }
  })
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

const profilSchema = z.object({
  id: idSchema,
  nama: buatSchema.shape.nama,
  // Kosong berarti kota tidak diganti dan `lokasi` dipakai apa adanya.
  kota: z.string().max(40),
  gantiKota: z.boolean(),
  lokasi: z.string().trim().max(120),
  jadwal: z.string().trim().max(80),
  tempat: z.string().trim().max(120),
})

export async function aturProfilHalaqah(
  input: z.input<typeof profilSchema>,
): Promise<HasilHalaqah> {
  const p = profilSchema.safeParse(input)
  if (!p.success) {
    const pesan = p.error.issues[0]?.message ?? ''
    return pesan.startsWith('Nama halaqah') ? { ok: false, pesan } : tidakSah
  }
  const d = p.data
  const kota = kotaHalaqah.find((k) => k.id === d.kota)
  if (d.kota && !kota) return { ok: false, pesan: 'Pilih kota halaqah kamu' }
  return jalankan(() =>
    tulisPengaturan(d.id, {
      nama: d.nama,
      lokasi: kota ? susunLokasi(d.lokasi, kota.nama) : d.lokasi,
      jadwal: d.jadwal,
      tempat: d.tempat,
      ...(kota && d.gantiKota
        ? { lat: kota.lat, lng: kota.lng, zonaWaktu: kota.zona }
        : {}),
    }),
  )
}

const aturSchema = z
  .object({
    untuk: z.enum(['ikhwan', 'akhwat', 'campur']),
    tampil: z.enum(['publik', 'tertutup', 'tersembunyi']),
    bolehMundur: z.number().int().min(0).max(3),
    acuan: z.enum(ACUAN),
    awalBulan: z.object({
      kunci: z.string().regex(/^1[45]\d{2}-(0[1-9]|1[0-2])$/),
      geser: z.number().int().min(-2).max(2),
    }),
  })
  .partial()

export async function aturHalaqah(
  id: string,
  ubah: z.input<typeof aturSchema>,
): Promise<HasilHalaqah> {
  const p = z.object({ id: idSchema, ubah: aturSchema }).safeParse({ id, ubah })
  if (!p.success) return tidakSah
  return jalankan(() => tulisPengaturan(p.data.id, p.data.ubah))
}

export async function aturPeranSaya(
  id: string,
  ubah: { sebutan?: string; ikutMengisi?: boolean },
): Promise<HasilHalaqah> {
  const p = z
    .object({
      id: idSchema,
      ubah: z
        .object({
          sebutan: z.string().trim().min(1).max(40),
          ikutMengisi: z.boolean(),
        })
        .partial(),
    })
    .safeParse({ id, ubah })
  if (!p.success) return tidakSah
  return jalankan(() => tulisPeranSaya(p.data.id, p.data.ubah))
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
