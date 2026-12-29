'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { bacaProfil } from '@/lib/auth/profil'
import { GalatHalaqah, tulisCatatan } from '@/lib/db/halaqah'
import { profilLengkap } from '@/lib/domain/profil'
import type { HasilHalaqah } from './halaqah'

const schema = z.object({
  halaqahId: z.uuid(),
  tentang: z.string().min(1).max(200),
  isi: z
    .string()
    .trim()
    .min(1, 'Tulis catatannya dulu')
    .max(1000, 'Catatan paling panjang 1000 karakter'),
})

export async function tambahCatatan(
  input: z.input<typeof schema>,
): Promise<HasilHalaqah> {
  const p = schema.safeParse(input)
  if (!p.success) {
    const soal = p.error.issues[0]
    return {
      ok: false,
      pesan:
        soal?.path[0] === 'isi'
          ? soal.message
          : 'Catatan belum tersimpan. Muat ulang halaman lalu coba lagi.',
    }
  }
  const profil = await bacaProfil()
  if (!profilLengkap(profil)) {
    return { ok: false, pesan: 'Masuk dan lengkapi profil kamu dulu' }
  }
  try {
    await tulisCatatan(p.data.halaqahId, p.data.tentang, p.data.isi)
    revalidatePath('/pantau', 'layout')
    return { ok: true }
  } catch (error) {
    return {
      ok: false,
      pesan:
        error instanceof GalatHalaqah
          ? error.message
          : 'Catatan belum tersimpan. Coba lagi.',
    }
  }
}
