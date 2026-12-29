import { NextResponse, type NextRequest } from 'next/server'
import {
  bacaSesiDariNilai,
  namaKukiProfilLokal,
  namaKukiSesiLokal,
} from '@/lib/auth/lokal'
import { profilLengkapDariKuki } from '@/lib/auth/profil'
import { pakaiAuthLokal } from '@/lib/auth/mode'
import { tujuanUndangan } from '@/lib/domain/halaqah'
import { jenisSah, namaSah } from '@/lib/domain/profil'
import { supabaseSiap } from '@/lib/supabase/env'
import { perbaruiSesiSupabase, salinSesi } from '@/lib/supabase/proxy'

const RUTE_MASUK = new Set(['/', '/masuk'])
const RUTE_BEBAS = new Set([
  '/',
  '/masuk',
  '/pratinjau',
  '/auth/callback',
  '/lengkapi',
])

function pratinjauTerbuka(): boolean {
  return process.env.NODE_ENV !== 'production' || process.env.AUTH_LOKAL === '1'
}

function ruteAplikasi(path: string): boolean {
  return (
    path === '/hari-ini' ||
    path.startsWith('/hari-ini/') ||
    path === '/raport' ||
    path.startsWith('/raport/') ||
    path === '/pantau' ||
    path.startsWith('/pantau/') ||
    path === '/halaqah' ||
    path.startsWith('/halaqah/') ||
    path === '/profil' ||
    path.startsWith('/profil/')
  )
}

function metadataLengkap(meta: unknown): boolean {
  if (!meta || typeof meta !== 'object') return false
  const isi = meta as Record<string, unknown>
  return (
    typeof isi.nama === 'string' &&
    namaSah(isi.nama) &&
    typeof isi.jenis === 'string' &&
    jenisSah(isi.jenis)
  )
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname
  if (path === '/pratinjau' && !pratinjauTerbuka()) {
    return new NextResponse(null, { status: 404 })
  }
  let response = NextResponse.next({ request })
  let masuk = false
  let lengkap = false

  if (supabaseSiap()) {
    const hasil = await perbaruiSesiSupabase(request)
    response = hasil.response
    masuk = hasil.masuk
    lengkap = metadataLengkap(hasil.metadata)
  } else if (pakaiAuthLokal()) {
    masuk = Boolean(
      bacaSesiDariNilai(
        request.cookies.get(namaKukiSesiLokal)?.value,
        Date.now(),
      ),
    )
    lengkap = profilLengkapDariKuki(
      request.cookies.get(namaKukiSesiLokal)?.value,
      request.cookies.get(namaKukiProfilLokal)?.value,
      Date.now(),
    )
  }

  if (!masuk && (ruteAplikasi(path) || path === '/lengkapi')) {
    const url = request.nextUrl.clone()
    url.pathname = '/masuk'
    return salinSesi(response, NextResponse.redirect(url))
  }

  if (masuk && !lengkap && (ruteAplikasi(path) || RUTE_MASUK.has(path))) {
    const url = request.nextUrl.clone()
    url.pathname = '/lengkapi'
    return salinSesi(response, NextResponse.redirect(url))
  }

  if (masuk && lengkap && (RUTE_MASUK.has(path) || path === '/lengkapi')) {
    const url = request.nextUrl.clone()
    const undangan = tujuanUndangan(
      request.cookies.get('serambi_undangan')?.value,
    )
    url.pathname = undangan ?? '/hari-ini'
    url.search = ''
    const hasil = salinSesi(response, NextResponse.redirect(url))
    if (request.cookies.has('serambi_undangan')) {
      hasil.cookies.delete('serambi_undangan')
    }
    return hasil
  }

  if (!RUTE_BEBAS.has(path) && !ruteAplikasi(path)) {
    return response
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sw.js|manifest.webmanifest|offline$|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
