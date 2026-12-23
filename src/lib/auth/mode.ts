import { supabaseSiap } from '@/lib/supabase/env'

export function pakaiAuthLokal(): boolean {
  if (supabaseSiap()) return false
  return (
    process.env.AUTH_LOKAL === '1' || process.env.NODE_ENV !== 'production'
  )
}

export function authSiap(): boolean {
  return supabaseSiap() || pakaiAuthLokal()
}
