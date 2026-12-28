import type { EmailPengingat } from '@/lib/domain/pengingat'

export function emailPengingatSiap(): boolean {
  return Boolean(
    process.env.RESEND_API_KEY?.trim() &&
    process.env.PENGINGAT_EMAIL_DARI?.trim(),
  )
}

export function alamatAplikasi(): string {
  const khusus = process.env.APP_URL?.trim()
  if (khusus) {
    const url = new URL(khusus)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      throw new Error('APP_URL belum benar')
    }
    return url.origin
  }
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (vercel) return `https://${vercel}`
  if (process.env.NODE_ENV !== 'production') return 'http://localhost:3000'
  return 'https://serambi-web.vercel.app'
}

export async function kirimEmailPengingat(
  kepada: string,
  email: EmailPengingat,
  kunciUnik: string,
): Promise<void> {
  const kunci = process.env.RESEND_API_KEY?.trim()
  const dari = process.env.PENGINGAT_EMAIL_DARI?.trim()
  if (!kunci || !dari) {
    throw new Error('Pengiriman email pengingat belum diatur')
  }
  const hasil = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kunci}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': kunciUnik,
    },
    body: JSON.stringify({
      from: dari,
      to: [kepada],
      subject: email.judul,
      text: email.teks,
      html: email.html,
    }),
    signal: AbortSignal.timeout(10_000),
    cache: 'no-store',
  })
  if (!hasil.ok) {
    throw new Error(`Pengiriman email gagal (${hasil.status})`)
  }
}
