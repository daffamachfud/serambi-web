import { NextResponse } from 'next/server'
import { supabaseSiap } from '@/lib/supabase/env'
import { buatKlienServer } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const kode = url.searchParams.get('code')
  const tujuan = new URL('/lengkapi', url.origin)

  if (!supabaseSiap() || !kode) {
    return NextResponse.redirect(new URL('/masuk', url.origin))
  }

  const supabase = await buatKlienServer()
  const { error } = await supabase.auth.exchangeCodeForSession(kode)
  if (error) {
    return NextResponse.redirect(new URL('/masuk', url.origin))
  }

  return NextResponse.redirect(tujuan)
}
