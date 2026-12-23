import { io } from 'next/cache'
import { pakaiAuthLokal } from './mode'
import { bacaSesiLokal, type SesiAuth } from './lokal'
import { supabaseSiap } from '@/lib/supabase/env'
import { buatKlienServer } from '@/lib/supabase/server'

export async function bacaSesi(): Promise<SesiAuth | null> {
  await io()

  if (supabaseSiap()) {
    const supabase = await buatKlienServer()
    const { data } = await supabase.auth.getClaims()
    const email = data?.claims?.email
    if (typeof email !== 'string' || !email) return null
    return { email }
  }

  if (pakaiAuthLokal()) {
    return bacaSesiLokal(Date.now())
  }

  return null
}
