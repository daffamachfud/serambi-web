import { createBrowserClient } from '@supabase/ssr'
import { kunciSupabase, urlSupabase } from './env'

export function buatKlienBrowser() {
  const url = urlSupabase()
  const kunci = kunciSupabase()
  if (!url || !kunci) {
    throw new Error('Supabase belum dikonfigurasi')
  }
  return createBrowserClient(url, kunci)
}
