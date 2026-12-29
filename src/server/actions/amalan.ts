'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { pustakaUntuk } from '@/data/contoh-untuk'
import { bacaProfil } from '@/lib/auth/profil'
import {
  akhiriAmalan,
  akhiriDaftarMusiman,
  bacaKelolaAmalan,
  tulisAmalan,
  tulisDaftarMusiman,
  tulisUrutanAmalan,
} from '@/lib/db/amalan'
import { GalatHalaqah } from '@/lib/db/halaqah'
import {
  BATAS_BAGIAN,
  BATAS_BOBOT,
  BATAS_PILIHAN,
  drafDari,
  galatDraf,
  namaDaftarMusiman,
  rapikanDraf,
  sudahAda,
  type DaftarKelola,
  type DataKelola,
} from '@/lib/domain/kelola-amalan'
import { hariAmalan } from '@/lib/domain/maghrib'
import { profilLengkap } from '@/lib/domain/profil'

export type HasilAmalan =
  { ok: true; id?: string } | { ok: false; pesan: string }

const idBebas = z.string().min(1).max(80)

const pilihanSchema = z
  .array(
    z.object({
      id: idBebas,
      nama: z.string().max(80),
      nilai: z.union([z.literal('plus'), z.number().gt(0).max(1)]),
    }),
  )
  .max(BATAS_PILIHAN)
  .refine((p) => new Set(p.map((x) => x.id)).size === p.length)

const drafSchema = z.object({
  nama: z.string().max(200),
  jenis: z.enum(['satu', 'grup', 'jumlah', 'pekanan', 'bulanan']),
  tanda: z.string().max(60).nullable(),
  keterangan: z.string().max(200),
  gugurSaatUdzur: z.boolean(),
  targetSepekan: z.number().int().min(1).max(7).nullable(),
  target: z.number().min(0).max(99_999).nullable(),
  satuan: z.string().max(20).nullable(),
  pilihan: pilihanSchema,
  bagian: z
    .array(
      z.object({
        id: idBebas,
        nama: z.string().max(80),
        bobot: z.number().int().min(1).max(BATAS_BOBOT),
        pilihan: pilihanSchema,
      }),
    )
    .max(BATAS_BAGIAN)
    .refine((b) => new Set(b.map((x) => x.id)).size === b.length),
})

const simpanSchema = z.object({
  halaqahId: z.uuid(),
  daftarId: z.uuid(),
  amalanId: z.uuid().nullable(),
  draf: drafSchema,
})

const tidakSah = {
  ok: false as const,
  pesan: 'Isian belum benar. Periksa lagi lalu coba sekali lagi.',
}

type Konteks = {
  data: DataKelola
  hari: string
  daftar: (id: string) => DaftarKelola
}

async function jalankan(
  halaqahId: string,
  kerja: (k: Konteks) => Promise<string | null>,
): Promise<HasilAmalan> {
  try {
    if (!profilLengkap(await bacaProfil())) {
      return { ok: false, pesan: 'Masuk dan lengkapi profil kamu dulu' }
    }
    const data = await bacaKelolaAmalan(halaqahId)
    if (!data) {
      return { ok: false, pesan: 'Hanya host yang bisa mengatur amalan' }
    }
    const id = await kerja({
      data,
      hari: hariAmalan(new Date(), {
        lat: Number(data.lat),
        lng: Number(data.lng),
        zonaWaktu: data.zonaWaktu,
      }),
      daftar: (daftarId) => {
        const d = data.daftar.find((x) => x.id === daftarId)
        if (!d) {
          throw new GalatHalaqah('Daftar ini sudah dihapus. Muat ulang halaman')
        }
        return d
      },
    })
    revalidatePath('/', 'layout')
    return id ? { ok: true, id } : { ok: true }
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

export async function simpanAmalan(
  input: z.input<typeof simpanSchema>,
): Promise<HasilAmalan> {
  const p = simpanSchema.safeParse(input)
  if (!p.success) return tidakSah
  const { halaqahId, daftarId, amalanId } = p.data
  const draf = rapikanDraf(p.data.draf)
  const galat = galatDraf(draf)
  if (galat) return { ok: false, pesan: galat }
  return jalankan(halaqahId, (k) =>
    tulisAmalan(k.daftar(daftarId).id, amalanId, k.hari, draf),
  )
}

export async function tambahDariContoh(input: {
  halaqahId: string
  daftarId: string
  kelompok: string
  nama: string
}): Promise<HasilAmalan> {
  const p = z
    .object({
      halaqahId: z.uuid(),
      daftarId: z.uuid(),
      kelompok: z.string().max(80),
      nama: z.string().max(80),
    })
    .safeParse(input)
  if (!p.success) return tidakSah
  const d = p.data
  return jalankan(d.halaqahId, async (k) => {
    const daftar = k.daftar(d.daftarId)
    const contoh = pustakaUntuk(k.data.untuk)
      .find((x) => x.nama === d.kelompok)
      ?.amalan.find((a) => a.nama === d.nama)
    if (!contoh) throw new GalatHalaqah('Contoh amalan tidak ditemukan')
    if (sudahAda(daftar.amalan, contoh.nama)) {
      throw new GalatHalaqah('Amalan ini sudah ada di daftar')
    }
    return tulisAmalan(daftar.id, null, k.hari, rapikanDraf(drafDari(contoh)))
  })
}

export async function hapusAmalan(input: {
  halaqahId: string
  amalanId: string
}): Promise<HasilAmalan> {
  const p = z
    .object({ halaqahId: z.uuid(), amalanId: z.uuid() })
    .safeParse(input)
  if (!p.success) return tidakSah
  return jalankan(p.data.halaqahId, (k) =>
    akhiriAmalan(p.data.amalanId, k.hari),
  )
}

export async function urutkanAmalan(input: {
  halaqahId: string
  daftarId: string
  ids: string[]
}): Promise<HasilAmalan> {
  const p = z
    .object({
      halaqahId: z.uuid(),
      daftarId: z.uuid(),
      ids: z.array(z.uuid()).min(1).max(100),
    })
    .safeParse(input)
  if (!p.success) return tidakSah
  return jalankan(p.data.halaqahId, (k) =>
    tulisUrutanAmalan(k.daftar(p.data.daftarId).id, p.data.ids),
  )
}

export async function buatDaftarMusiman(input: {
  halaqahId: string
  bulan: number
}): Promise<HasilAmalan> {
  const p = z
    .object({
      halaqahId: z.uuid(),
      bulan: z.number().int().min(1).max(12),
    })
    .safeParse(input)
  if (!p.success) return tidakSah
  const { halaqahId, bulan } = p.data
  return jalankan(halaqahId, (k) =>
    tulisDaftarMusiman(halaqahId, bulan, namaDaftarMusiman(bulan), k.hari),
  )
}

export async function hapusDaftarMusiman(input: {
  halaqahId: string
  daftarId: string
}): Promise<HasilAmalan> {
  const p = z
    .object({ halaqahId: z.uuid(), daftarId: z.uuid() })
    .safeParse(input)
  if (!p.success) return tidakSah
  return jalankan(p.data.halaqahId, (k) =>
    akhiriDaftarMusiman(k.daftar(p.data.daftarId).id, k.hari),
  )
}
