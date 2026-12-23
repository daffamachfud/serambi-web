export function urlSupabase(): string | undefined {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  return url ? url : undefined
}

export function kunciSupabase(): string | undefined {
  const kunci =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  return kunci ? kunci : undefined
}

export function supabaseSiap(): boolean {
  return Boolean(urlSupabase() && kunciSupabase())
}
