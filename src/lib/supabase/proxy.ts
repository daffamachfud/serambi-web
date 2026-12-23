import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { kunciSupabase, urlSupabase } from './env'

export async function perbaruiSesiSupabase(request: NextRequest) {
  let response = NextResponse.next({ request })
  const url = urlSupabase()
  const kunci = kunciSupabase()
  if (!url || !kunci) return { response, masuk: false, metadata: null }

  const supabase = createServerClient(url, kunci, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value)
        })
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options)
        })
        Object.entries(headers).forEach(([key, value]) => {
          response.headers.set(key, value)
        })
      },
    },
  })

  const { data } = await supabase.auth.getUser()
  return {
    response,
    masuk: Boolean(data.user),
    metadata: data.user?.user_metadata ?? null,
  }
}

export function salinSesi(
  dari: NextResponse,
  ke: NextResponse,
): NextResponse {
  dari.cookies.getAll().forEach((cookie) => {
    ke.cookies.set(cookie)
  })
  for (const header of ['cache-control', 'expires', 'pragma']) {
    const value = dari.headers.get(header)
    if (value) ke.headers.set(header, value)
  }
  return ke
}
