'use server'

import { z } from 'zod'
import { bacaProfil } from '@/lib/auth/profil'
import { cariHalaqah, GalatHalaqah } from '@/lib/db/halaqah'
import type { RingkasHalaqah } from '@/lib/domain/halaqah'
import { profilLengkap } from '@/lib/domain/profil'

export async function cariHalaqahAksi(
  kata: string,
): Promise<
  { ok: true; daftar: RingkasHalaqah[] } | { ok: false; pesan: string }
> {
  const p = z.string().trim().max(80).safeParse(kata)
  if (!p.success) {
    return { ok: false, pesan: 'Pencarian maksimal 80 karakter' }
  }
  if (!profilLengkap(await bacaProfil())) {
    return { ok: false, pesan: 'Masuk dan lengkapi profil kamu dulu' }
  }
  try {
    return { ok: true, daftar: await cariHalaqah(p.data) }
  } catch (error) {
    return {
      ok: false,
      pesan:
        error instanceof GalatHalaqah
          ? error.message
          : 'Pencarian belum berhasil. Coba lagi.',
    }
  }
}
