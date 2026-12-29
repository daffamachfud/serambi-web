import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { kunciSupabase, urlSupabase } from './env'

export async function buatKlienServer() {
  const url = urlSupabase()
  const kunci = kunciSupabase()
  if (!url || !kunci) {
    throw new Error('Supabase belum dikonfigurasi')
  }

  const cookieStore = await cookies()

  return createServerClient(url, kunci, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        } catch {
          // Dipanggil dari Server Component. Proxy yang menyegarkan sesi.
        }
      },
    },
  })
}
