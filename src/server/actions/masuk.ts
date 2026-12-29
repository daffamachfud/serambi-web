'use server'

import { writeFile } from 'node:fs/promises'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import {
  buatKodeEmail,
  cocokkanKodeLokal,
  hapusSesiLokal,
  simpanKodeLokal,
  simpanSesiLokal,
} from '@/lib/auth/lokal'
import { emailSah, kodeSah, rapikanEmail, rapikanKode } from '@/lib/auth/email'
import { sisaDariPesanAuth } from '@/lib/auth/jeda-otp'
import { authSiap, pakaiAuthLokal } from '@/lib/auth/mode'
import { supabaseSiap } from '@/lib/supabase/env'
import { buatKlienServer } from '@/lib/supabase/server'

export type HasilMasuk =
  | { ok: true; kodeLokal?: string }
  | { ok: false; pesan: string; sisaDetik?: number }

async function asalSitus(): Promise<string> {
  const h = await headers()
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000'
  const proto = h.get('x-forwarded-proto') ?? 'http'
  return `${proto}://${host}`
}

const skemaEmail = z.object({
  email: z.string(),
})

const skemaKode = z.object({
  email: z.string(),
  kode: z.string(),
})

function namaBerkasOtp(email: string): string {
  return `.otp-${email.replace(/[^a-z0-9@._+-]/g, '')}`
}

async function catatKodeLokal(email: string, kode: string) {
  if (process.env.NODE_ENV === 'production' && process.env.AUTH_LOKAL !== '1') {
    return
  }
  await writeFile(namaBerkasOtp(email), kode, 'utf8')
}

export async function kirimKodeEmail(input: {
  email: string
}): Promise<HasilMasuk> {
  const parsed = skemaEmail.safeParse(input)
  if (!parsed.success) {
    return { ok: false, pesan: 'Email belum benar' }
  }

  const email = rapikanEmail(parsed.data.email)
  if (!emailSah(email)) {
    return { ok: false, pesan: 'Email belum benar' }
  }

  if (!authSiap()) {
    return { ok: false, pesan: 'Masuk dengan email belum tersambung' }
  }

  if (supabaseSiap()) {
    const supabase = await buatKlienServer()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    })
    if (error) {
      const sisa = sisaDariPesanAuth(error.message)
      if (sisa) {
        return {
          ok: false,
          pesan: `Kirim ulang dalam ${sisa} detik`,
          sisaDetik: sisa,
        }
      }
      return {
        ok: false,
        pesan: 'Kode belum terkirim. Coba lagi sebentar lagi.',
      }
    }
    return { ok: true }
  }

  if (!pakaiAuthLokal()) {
    return { ok: false, pesan: 'Masuk dengan email belum tersambung' }
  }

  const kode = buatKodeEmail()
  await simpanKodeLokal(email, kode)
  await catatKodeLokal(email, kode)
  console.info(`Kode masuk lokal untuk ${email}: ${kode}`)
  return { ok: true, kodeLokal: kode }
}

export async function masukDenganGoogle(): Promise<HasilMasuk> {
  if (supabaseSiap()) {
    const supabase = await buatKlienServer()
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${await asalSitus()}/auth/callback` },
    })
    if (error || !data.url) {
      return {
        ok: false,
        pesan: 'Masuk dengan Google belum tersambung. Coba lagi sebentar lagi.',
      }
    }
    redirect(data.url)
  }

  if (!pakaiAuthLokal()) {
    return { ok: false, pesan: 'Masuk dengan Google belum tersambung' }
  }

  await simpanSesiLokal('google@contoh.com')
  redirect('/lengkapi')
}

export async function verifikasiKodeEmail(input: {
  email: string
  kode: string
}): Promise<HasilMasuk> {
  const parsed = skemaKode.safeParse(input)
  if (!parsed.success) {
    return { ok: false, pesan: 'Kode belum cocok' }
  }

  const email = rapikanEmail(parsed.data.email)
  const kode = rapikanKode(parsed.data.kode)
  if (!emailSah(email) || !kodeSah(kode)) {
    return { ok: false, pesan: 'Kode belum cocok' }
  }

  if (supabaseSiap()) {
    const supabase = await buatKlienServer()
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: kode,
      type: 'email',
    })
    if (error) {
      return { ok: false, pesan: 'Kode belum cocok' }
    }
    redirect('/lengkapi')
  }

  if (!pakaiAuthLokal()) {
    return { ok: false, pesan: 'Masuk dengan email belum tersambung' }
  }

  const cocok = await cocokkanKodeLokal(email, kode)
  if (!cocok) {
    return { ok: false, pesan: 'Kode belum cocok' }
  }

  await simpanSesiLokal(email)
  redirect('/lengkapi')
}

export async function keluar() {
  const jar = await cookies()
  if (jar.has('serambi_undangan')) jar.delete('serambi_undangan')
  if (supabaseSiap()) {
    const supabase = await buatKlienServer()
    await supabase.auth.signOut()
  } else {
    await hapusSesiLokal()
  }
  redirect('/')
}
