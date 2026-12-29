'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { tujuanUndangan } from '@/lib/domain/halaqah'
import { z } from 'zod'
import {
  jenisSah,
  namaSah,
  rapikanNama,
  rapikanWa,
  waSah,
  type JenisAkun,
} from '@/lib/domain/profil'
import { tulisProfil } from '@/lib/auth/profil'

export type HasilProfil = { ok: true } | { ok: false; pesan: string }

const skema = z.object({
  nama: z.string(),
  jenis: z.string(),
  noWa: z.string(),
})

export async function simpanProfilAwal(input: {
  nama: string
  jenis: string
  noWa: string
}): Promise<HasilProfil> {
  const parsed = skema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, pesan: 'Profil belum lengkap' }
  }

  const nama = rapikanNama(parsed.data.nama)
  if (!namaSah(nama)) {
    return { ok: false, pesan: 'Nama panggilan belum benar' }
  }

  if (!jenisSah(parsed.data.jenis)) {
    return { ok: false, pesan: 'Pilih Ikhwan atau Akhwat' }
  }

  const noWaMentah = parsed.data.noWa.trim()
  if (!waSah(noWaMentah)) {
    return { ok: false, pesan: 'Nomor WhatsApp belum benar' }
  }

  const jenis: JenisAkun = parsed.data.jenis
  const tersimpan = await tulisProfil({
    nama,
    jenis,
    noWa: noWaMentah ? rapikanWa(noWaMentah) : null,
  })

  if (!tersimpan) {
    return { ok: false, pesan: 'Profil belum tersimpan. Coba lagi.' }
  }

  const jar = await cookies()
  const undangan = tujuanUndangan(jar.get('serambi_undangan')?.value)
  if (jar.has('serambi_undangan')) jar.delete('serambi_undangan')
  redirect(undangan ?? '/hari-ini')
}
