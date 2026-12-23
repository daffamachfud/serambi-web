import { io } from 'next/cache'
import {
  jenisSah,
  namaSah,
  profilLengkap,
  rapikanNama,
  type JenisAkun,
  type ProfilAkun,
} from '@/lib/domain/profil'
import { pakaiAuthLokal } from './mode'
import {
  bacaProfilDariNilai,
  bacaProfilLokal,
  bacaSesiDariNilai,
  bacaSesiLokal,
  simpanProfilLokal,
} from './lokal'
import { supabaseSiap } from '@/lib/supabase/env'
import { buatKlienServer } from '@/lib/supabase/server'

export type ProfilTerbaca = {
  nama: string
  jenis: JenisAkun | null
  noWa: string | null
  namaAwal: string
}

function dariMetadata(meta: Record<string, unknown> | undefined): Partial<ProfilAkun> {
  const nama = typeof meta?.nama === 'string' ? meta.nama : ''
  const jenis = typeof meta?.jenis === 'string' && jenisSah(meta.jenis) ? meta.jenis : null
  const noWa = typeof meta?.no_wa === 'string' && meta.no_wa ? meta.no_wa : null
  return {
    nama,
    jenis: jenis ?? undefined,
    noWa,
  }
}

function namaDariAkun(meta: Record<string, unknown> | undefined): string {
  const kandidat = [meta?.nama, meta?.full_name, meta?.name]
  for (const nilai of kandidat) {
    if (typeof nilai === 'string' && namaSah(nilai)) return rapikanNama(nilai)
  }
  return ''
}

async function bacaProfilTabel(): Promise<Partial<ProfilAkun> | null> {
  const supabase = await buatKlienServer()
  const { data: auth } = await supabase.auth.getUser()
  const id = auth.user?.id
  if (!id) return null

  const { data, error } = await supabase
    .from('profiles')
    .select('nama, jenis, no_wa')
    .eq('id', id)
    .maybeSingle()

  if (error || !data) return null
  if (typeof data.nama !== 'string' || typeof data.jenis !== 'string') return null
  if (!jenisSah(data.jenis)) return null

  return {
    nama: data.nama,
    jenis: data.jenis,
    noWa: typeof data.no_wa === 'string' && data.no_wa ? data.no_wa : null,
  }
}

export async function bacaProfil(): Promise<ProfilTerbaca | null> {
  await io()

  if (supabaseSiap()) {
    const supabase = await buatKlienServer()
    const { data } = await supabase.auth.getUser()
    const user = data.user
    if (!user) return null

    const meta = (user.user_metadata ?? {}) as Record<string, unknown>
    const tabel = await bacaProfilTabel()
    const sumber = tabel ?? dariMetadata(meta)
    return {
      nama: sumber.nama ?? '',
      jenis: sumber.jenis && jenisSah(sumber.jenis) ? sumber.jenis : null,
      noWa: sumber.noWa ?? null,
      namaAwal: namaDariAkun(meta),
    }
  }

  if (!pakaiAuthLokal()) return null

  const sesi = await bacaSesiLokal(Date.now())
  if (!sesi) return null
  const lokal = await bacaProfilLokal(sesi.email)
  return {
    nama: lokal?.nama ?? '',
    jenis: lokal?.jenis ?? null,
    noWa: lokal?.noWa ?? null,
    namaAwal: lokal?.nama ?? '',
  }
}

export async function profilSudahLengkap(): Promise<boolean> {
  const profil = await bacaProfil()
  return profilLengkap(profil)
}

export async function tulisProfil(profil: ProfilAkun): Promise<boolean> {
  if (supabaseSiap()) {
    const supabase = await buatKlienServer()
    const { data } = await supabase.auth.getUser()
    const user = data.user
    if (!user) return false

    const { error: metaError } = await supabase.auth.updateUser({
      data: {
        nama: profil.nama,
        jenis: profil.jenis,
        no_wa: profil.noWa,
      },
    })
    if (metaError) return false

    await supabase.auth.refreshSession()
    await supabase.from('profiles').upsert({
      id: user.id,
      nama: profil.nama,
      jenis: profil.jenis,
      no_wa: profil.noWa,
    })
    return true
  }

  if (!pakaiAuthLokal()) return false
  const sesi = await bacaSesiLokal(Date.now())
  if (!sesi) return false
  await simpanProfilLokal(sesi.email, profil)
  return true
}

export function profilLengkapDariKuki(
  nilaiSesi: string | undefined,
  nilaiProfil: string | undefined,
  sekarang: number,
): boolean {
  const sesi = bacaSesiDariNilai(nilaiSesi, sekarang)
  if (!sesi) return false
  return profilLengkap(bacaProfilDariNilai(nilaiProfil, sesi.email, sekarang))
}
