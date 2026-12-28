import { createClient } from '@supabase/supabase-js'
import { io } from 'next/cache'
import { bacaSesiLokal } from '@/lib/auth/lokal'
import { pakaiAuthLokal } from '@/lib/auth/mode'
import type { KandidatPengingat } from '@/lib/domain/pengingat'
import { kunciSupabase, supabaseSiap, urlSupabase } from '@/lib/supabase/env'
import { buatKlienServer } from '@/lib/supabase/server'

export type PreferensiPengingat =
  { tersedia: true; aktif: boolean } | { tersedia: false; aktif: false }

export class GalatPengingat extends Error {}

type Lokal = {
  aktif: Map<string, boolean>
  uji: Map<string, number>
}

const g = globalThis as typeof globalThis & { serambiPengingatLokal?: Lokal }

function lokal(): Lokal {
  if (!g.serambiPengingatLokal) {
    g.serambiPengingatLokal = {
      aktif: new Map(),
      uji: new Map(),
    }
  }
  return g.serambiPengingatLokal
}

async function penggunaLokal() {
  await io()
  if (!pakaiAuthLokal())
    throw new GalatPengingat('Masuk dulu untuk melanjutkan')
  const sesi = await bacaSesiLokal(Date.now())
  if (!sesi) throw new GalatPengingat('Masuk dulu untuk melanjutkan')
  return sesi.email
}

async function klienPengguna() {
  await io()
  const supabase = await buatKlienServer()
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) {
    throw new GalatPengingat('Masuk dulu untuk melanjutkan')
  }
  return { supabase, id: data.user.id }
}

export async function bacaPreferensiPengingat(): Promise<PreferensiPengingat> {
  if (!supabaseSiap()) {
    const id = await penggunaLokal()
    return { tersedia: true, aktif: lokal().aktif.get(id) ?? false }
  }
  const { supabase, id } = await klienPengguna()
  const { data, error } = await supabase
    .from('pengingat_email')
    .select('aktif')
    .eq('profile_id', id)
    .maybeSingle()
  if (error) {
    if (error.code === '42P01' || error.code === 'PGRST205') {
      return { tersedia: false, aktif: false }
    }
    throw new GalatPengingat(
      'Pengaturan pengingat belum bisa dimuat. Coba lagi.',
    )
  }
  return { tersedia: true, aktif: Boolean(data?.aktif) }
}

export async function tulisPreferensiPengingat(aktif: boolean) {
  if (!supabaseSiap()) {
    lokal().aktif.set(await penggunaLokal(), aktif)
    return
  }
  const { supabase } = await klienPengguna()
  const { error } = await supabase.rpc('atur_pengingat_email', {
    p_aktif: aktif,
  })
  if (error) {
    throw new GalatPengingat('Pengaturan pengingat belum tersimpan. Coba lagi.')
  }
}

export async function mintaUjiPengingat(): Promise<boolean> {
  if (!supabaseSiap()) {
    const id = await penggunaLokal()
    const s = lokal()
    const sebelum = s.uji.get(id)
    const sekarang = Date.now()
    if (sebelum && sekarang - sebelum < 5 * 60 * 1000) return false
    s.uji.set(id, sekarang)
    return true
  }
  const { supabase } = await klienPengguna()
  const { data, error } = await supabase.rpc('minta_uji_pengingat')
  if (error) {
    throw new GalatPengingat('Email uji belum bisa dikirim. Coba lagi.')
  }
  return data === true
}

export type PenyimpanPengingat = {
  kandidat(): Promise<KandidatPengingat[]>
  klaim(k: KandidatPengingat, hari: string): Promise<boolean>
  selesai(k: KandidatPengingat, hari: string, berhasil: boolean): Promise<void>
}

export function penyimpanPengingat(
  rahasia: string,
  batas: number,
): PenyimpanPengingat {
  const url = urlSupabase()
  const kunci = kunciSupabase()
  if (!url || !kunci) {
    throw new GalatPengingat('Supabase belum dikonfigurasi')
  }
  const supabase = createClient(url, kunci, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  async function rpc<T>(nama: string, args: Record<string, unknown> = {}) {
    const { data, error } = await supabase.rpc(nama, {
      p_rahasia: rahasia,
      ...args,
    })
    if (error) throw new GalatPengingat('Data pengingat belum bisa diproses')
    return data as T
  }
  return {
    async kandidat() {
      const data = await rpc<KandidatPengingat[]>('kandidat_pengingat')
      return (data ?? []).map((k) => ({
        ...k,
        lat: Number(k.lat),
        lng: Number(k.lng),
        geserHari: Number(k.geserHari),
      }))
    },
    async klaim(k, hari) {
      return (
        (await rpc<boolean>('klaim_pengingat', {
          p_profile: k.profileId,
          p_halaqah: k.halaqahId,
          p_hari: hari,
          p_batas: batas,
        })) === true
      )
    },
    async selesai(k, hari, berhasil) {
      await rpc('selesai_pengingat', {
        p_profile: k.profileId,
        p_halaqah: k.halaqahId,
        p_hari: hari,
        p_berhasil: berhasil,
      })
    },
  }
}
