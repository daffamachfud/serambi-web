'use server'

import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { pakaiAuthLokal } from '@/lib/auth/mode'
import { bacaProfil } from '@/lib/auth/profil'
import { bacaSesi } from '@/lib/auth/sesi'
import { bacaHalaqahSaya } from '@/lib/db/halaqah'
import { bacaKonteksIsian } from '@/lib/db/isian'
import {
  GalatPengingat,
  mintaUjiPengingat,
  tulisPreferensiPengingat,
} from '@/lib/db/pengingat'
import { hariAmalan } from '@/lib/domain/maghrib'
import { buatEmailPengingat } from '@/lib/domain/pengingat'
import { profilLengkap } from '@/lib/domain/profil'
import {
  alamatAplikasi,
  emailPengingatSiap,
  kirimEmailPengingat,
} from '@/lib/email/pengingat'

export type HasilPengingat =
  | {
      ok: true
      pesan: string
      pratinjau?: { judul: string; teks: string }
    }
  | { ok: false; pesan: string }

export async function aturPengingatEmail(
  aktif: boolean,
): Promise<HasilPengingat> {
  const p = z.boolean().safeParse(aktif)
  if (!p.success) return { ok: false, pesan: 'Pilihan pengingat belum benar' }
  try {
    if (!profilLengkap(await bacaProfil())) {
      return { ok: false, pesan: 'Masuk dan lengkapi profil kamu dulu' }
    }
    await tulisPreferensiPengingat(p.data)
    revalidatePath('/profil')
    return {
      ok: true,
      pesan: p.data
        ? 'Pengingat email diaktifkan'
        : 'Pengingat email dimatikan',
    }
  } catch (error) {
    return {
      ok: false,
      pesan:
        error instanceof GalatPengingat
          ? error.message
          : 'Pengaturan pengingat belum tersimpan. Coba lagi.',
    }
  }
}

export async function ujiPengingatEmail(): Promise<HasilPengingat> {
  try {
    const sesi = await bacaSesi()
    const profil = await bacaProfil()
    if (!sesi || !profilLengkap(profil)) {
      return { ok: false, pesan: 'Masuk dan lengkapi profil kamu dulu' }
    }
    const lokal = pakaiAuthLokal()
    if (!lokal && !emailPengingatSiap()) {
      return {
        ok: false,
        pesan: 'Pengiriman email pengingat belum diatur',
      }
    }
    const h = (await bacaHalaqahSaya()).find((x) => x.ikutMengisi)
    if (!h) {
      return {
        ok: false,
        pesan: 'Masuk ke halaqah yang kamu ikuti untuk mencoba pengingat',
      }
    }
    const k = await bacaKonteksIsian(h.id)
    if (!k) {
      return { ok: false, pesan: 'Halaqah ini belum bisa dibuka' }
    }
    const email = buatEmailPengingat(
      profil.nama,
      {
        halaqahId: h.id,
        halaqah: h.nama,
        hari: hariAmalan(new Date(), k.halaqah),
        geserBulan: k.halaqah.geserBulan,
      },
      alamatAplikasi(),
      true,
    )
    if (lokal) {
      return {
        ok: true,
        pesan: 'Pratinjau email di mode lokal',
        pratinjau: { judul: email.judul, teks: email.teks },
      }
    }
    if (!(await mintaUjiPengingat())) {
      return {
        ok: false,
        pesan: 'Tunggu 5 menit sebelum mengirim email uji lagi',
      }
    }
    await kirimEmailPengingat(
      sesi.email,
      email,
      `uji-pengingat/${randomUUID()}`,
    )
    return { ok: true, pesan: `Email uji dikirim ke ${sesi.email}` }
  } catch (error) {
    return {
      ok: false,
      pesan:
        error instanceof GalatPengingat
          ? error.message
          : 'Email uji belum terkirim. Coba lagi nanti.',
    }
  }
}
