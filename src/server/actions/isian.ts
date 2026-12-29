'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { bacaProfil } from '@/lib/auth/profil'
import {
  bacaKonteksIsian,
  GalatIsian,
  tulisIsian,
  tulisPeriode,
  tulisUdzur,
  type KonteksIsian,
} from '@/lib/db/isian'
import { amalanBerlaku } from '@/lib/domain/daftar'
import {
  bisaDiisi,
  buatIsian,
  daftarUntukHari,
  kodeSah,
  kunciPeriode,
  tanggalSah,
  type Isian,
} from '@/lib/domain/hari-ini'
import { hariAmalan } from '@/lib/domain/maghrib'
import { profilLengkap } from '@/lib/domain/profil'

export type HasilIsian =
  | { ok: true; isian?: Isian | null }
  | { ok: false; pesan: string; ulang?: true }

const idAmalan = z.string().min(1).max(160)
const hariSchema = z.string().refine(tanggalSah, 'Tanggal belum benar')

const satuSchema = z.union([
  z.literal('ok'),
  z.literal('x'),
  z.object({ p: z.string().min(1).max(160) }).strict(),
])

const kodeSchema = z.union([
  z.literal('ok'),
  z.literal('x'),
  z.number().finite().min(0).max(100_000),
  z.object({ p: z.string().min(1).max(160) }).strict(),
  z.record(z.string().max(160), satuSchema),
])

const isiSchema = z.object({
  halaqahId: z.uuid(),
  amalanId: idAmalan,
  hari: hariSchema,
  kode: kodeSchema.nullable(),
})

const tidakSah = {
  ok: false as const,
  pesan: 'Isian belum benar. Periksa lagi lalu coba sekali lagi.',
}

async function jalankan(kerja: () => Promise<HasilIsian>): Promise<HasilIsian> {
  try {
    if (!profilLengkap(await bacaProfil())) {
      // Isian ditahan di perangkat sampai pengguna masuk lagi.
      return {
        ok: false,
        pesan: 'Masuk dan lengkapi profil kamu dulu',
        ulang: true,
      }
    }
    const hasil = await kerja()
    if (hasil.ok) {
      revalidatePath('/hari-ini')
      revalidatePath('/halaqah/[id]', 'page')
    }
    return hasil
  } catch (error) {
    return {
      ok: false,
      pesan:
        error instanceof GalatIsian
          ? error.message
          : 'Isian belum tersimpan. Coba lagi.',
    }
  }
}

async function konteksTerbuka(
  halaqahId: string,
  hari: string,
): Promise<KonteksIsian> {
  const k = await bacaKonteksIsian(halaqahId)
  if (!k) {
    throw new GalatIsian('Kamu tidak mengisi amalan di halaqah ini')
  }
  const hariIni = hariAmalan(new Date(), k.halaqah)
  if (!bisaDiisi(hari, hariIni, k.halaqah.bolehMundur)) {
    throw new GalatIsian(
      hari > hariIni ? 'Hari ini belum tiba' : 'Hari ini sudah terkunci',
    )
  }
  return k
}

export async function isiAmalan(input: {
  halaqahId: string
  amalanId: string
  hari: string
  kode: unknown
}): Promise<HasilIsian> {
  const p = isiSchema.safeParse(input)
  if (!p.success) return tidakSah
  const d = p.data
  return jalankan(async () => {
    const k = await konteksTerbuka(d.halaqahId, d.hari)
    const daftar = daftarUntukHari(k.daftar, d.hari, k.halaqah.geserBulan)
    const a = daftar.amalan.find(
      (x) => x.id === d.amalanId && amalanBerlaku(x, d.hari),
    )
    if (!a || a.jenis === 'pekanan' || a.jenis === 'bulanan') {
      return {
        ok: false,
        pesan: 'Amalan ini tidak ada di daftar hari tersebut',
      }
    }
    if (d.kode === null) {
      await tulisIsian(k, a.id, d.hari, null)
      return { ok: true, isian: null }
    }
    if (!kodeSah(a, d.kode)) return tidakSah
    const isian = buatIsian(a, d.hari, d.kode)
    await tulisIsian(k, a.id, d.hari, isian)
    return { ok: true, isian }
  })
}

export async function isiPeriode(input: {
  halaqahId: string
  amalanId: string
  hari: string
  angka: number
}): Promise<HasilIsian> {
  const p = z
    .object({
      halaqahId: z.uuid(),
      amalanId: idAmalan,
      hari: hariSchema,
      angka: z.number().finite().min(0).max(100_000),
    })
    .safeParse(input)
  if (!p.success) return tidakSah
  const d = p.data
  return jalankan(async () => {
    const k = await konteksTerbuka(d.halaqahId, d.hari)
    const daftar = daftarUntukHari(k.daftar, d.hari, k.halaqah.geserBulan)
    const a = daftar.amalan.find(
      (x) => x.id === d.amalanId && amalanBerlaku(x, d.hari),
    )
    if (!a || (a.jenis !== 'pekanan' && a.jenis !== 'bulanan')) {
      return {
        ok: false,
        pesan: 'Amalan ini tidak ada di daftar hari tersebut',
      }
    }
    await tulisPeriode(
      a.id,
      kunciPeriode(a, d.hari, k.halaqah.geserBulan),
      d.angka,
    )
    return { ok: true }
  })
}

export async function aturUdzur(input: {
  halaqahId: string
  hari: string
  aktif: boolean
}): Promise<HasilIsian> {
  const p = z
    .object({
      halaqahId: z.uuid(),
      hari: hariSchema,
      aktif: z.boolean(),
    })
    .safeParse(input)
  if (!p.success) return tidakSah
  return jalankan(async () => {
    await konteksTerbuka(p.data.halaqahId, p.data.hari)
    await tulisUdzur(p.data.hari, p.data.aktif)
    return { ok: true }
  })
}
