import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import type { JenisAkun, ProfilAkun } from '@/lib/domain/profil'
import { jenisSah, namaSah } from '@/lib/domain/profil'

const KUKI_KODE = 'serambi-kode'
const KUKI_SESI = 'serambi-sesi'
const KUKI_PROFIL = 'serambi-profil'
const UMUR_KODE_DETIK = 60 * 10
const UMUR_SESI_DETIK = 60 * 60 * 24 * 30
const MAKS_COBA = 5

type IsiKode = {
  email: string
  hash: string
  exp: number
  sisa: number
}

type IsiSesi = {
  email: string
  exp: number
}

type IsiProfil = {
  email: string
  nama: string
  jenis: JenisAkun
  noWa: string | null
  exp: number
}

export type SesiAuth = {
  email: string
}

function rahasiaAuth(): string {
  const dariEnv = process.env.AUTH_RAHASIA?.trim()
  if (dariEnv) return dariEnv
  if (process.env.NODE_ENV !== 'production' || process.env.AUTH_LOKAL === '1') {
    return 'serambi-lokal-dev'
  }
  throw new Error('AUTH_RAHASIA belum diisi')
}

function tanda(isi: string): string {
  return createHmac('sha256', rahasiaAuth()).update(isi).digest('base64url')
}

function bungkus(data: unknown): string {
  const isi = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url')
  return `${isi}.${tanda(isi)}`
}

function buka<T>(nilai: string | undefined): T | null {
  if (!nilai) return null
  const [isi, mac] = nilai.split('.')
  if (!isi || !mac) return null
  const harus = tanda(isi)
  const a = Buffer.from(mac)
  const b = Buffer.from(harus)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  try {
    return JSON.parse(Buffer.from(isi, 'base64url').toString('utf8')) as T
  } catch {
    return null
  }
}

function hashKode(email: string, kode: string): string {
  return createHmac('sha256', rahasiaAuth())
    .update(`${email}:${kode}`)
    .digest('base64url')
}

function opsiKuki(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  }
}

export function buatKodeEmail(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, '0')
}

export async function simpanKodeLokal(email: string, kode: string) {
  const jar = await cookies()
  const isi: IsiKode = {
    email,
    hash: hashKode(email, kode),
    exp: Date.now() + UMUR_KODE_DETIK * 1000,
    sisa: MAKS_COBA,
  }
  jar.set(KUKI_KODE, bungkus(isi), opsiKuki(UMUR_KODE_DETIK))
}

export async function cocokkanKodeLokal(
  email: string,
  kode: string,
): Promise<boolean> {
  const jar = await cookies()
  const isi = buka<IsiKode>(jar.get(KUKI_KODE)?.value)
  if (!isi || isi.email !== email || isi.exp < Date.now() || isi.sisa <= 0) {
    jar.delete(KUKI_KODE)
    return false
  }

  const cocok = isi.hash === hashKode(email, kode)
  if (!cocok) {
    const sisa = isi.sisa - 1
    if (sisa <= 0) {
      jar.delete(KUKI_KODE)
    } else {
      jar.set(
        KUKI_KODE,
        bungkus({ ...isi, sisa }),
        opsiKuki(Math.max(1, Math.ceil((isi.exp - Date.now()) / 1000))),
      )
    }
    return false
  }

  jar.delete(KUKI_KODE)
  return true
}

export async function simpanSesiLokal(email: string) {
  const jar = await cookies()
  const isi: IsiSesi = {
    email,
    exp: Date.now() + UMUR_SESI_DETIK * 1000,
  }
  jar.set(KUKI_SESI, bungkus(isi), opsiKuki(UMUR_SESI_DETIK))
}

export async function simpanProfilLokal(email: string, profil: ProfilAkun) {
  const jar = await cookies()
  const isi: IsiProfil = {
    email,
    nama: profil.nama,
    jenis: profil.jenis,
    noWa: profil.noWa,
    exp: Date.now() + UMUR_SESI_DETIK * 1000,
  }
  jar.set(KUKI_PROFIL, bungkus(isi), opsiKuki(UMUR_SESI_DETIK))
}

export function bacaProfilDariNilai(
  nilai: string | undefined,
  email: string,
  sekarang: number,
): ProfilAkun | null {
  const isi = buka<IsiProfil>(nilai)
  if (!isi || isi.email !== email || isi.exp < sekarang) return null
  if (!namaSah(isi.nama) || !jenisSah(isi.jenis)) return null
  return {
    nama: isi.nama,
    jenis: isi.jenis,
    noWa: isi.noWa,
  }
}

export async function bacaProfilLokal(email: string): Promise<ProfilAkun | null> {
  const jar = await cookies()
  return bacaProfilDariNilai(jar.get(KUKI_PROFIL)?.value, email, Date.now())
}

export async function hapusSesiLokal() {
  const jar = await cookies()
  jar.delete(KUKI_SESI)
  jar.delete(KUKI_KODE)
}

export function bacaSesiDariNilai(
  nilai: string | undefined,
  sekarang: number,
): SesiAuth | null {
  const isi = buka<IsiSesi>(nilai)
  if (!isi || isi.exp < sekarang || !isi.email) return null
  return { email: isi.email }
}

export async function bacaSesiLokal(sekarang: number): Promise<SesiAuth | null> {
  const jar = await cookies()
  return bacaSesiDariNilai(jar.get(KUKI_SESI)?.value, sekarang)
}

export const namaKukiSesiLokal = KUKI_SESI
export const namaKukiProfilLokal = KUKI_PROFIL
