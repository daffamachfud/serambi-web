import type { EmailKabar, KabarDiterima } from '@/lib/domain/kabar'
import { buatEmailDiterima } from '@/lib/domain/kabar'
import { alamatAplikasi } from '@/lib/email/pengingat'

function dariKabar(): string | undefined {
  return (
    process.env.KABAR_EMAIL_DARI?.trim() ||
    process.env.PENGINGAT_EMAIL_DARI?.trim()
  )
}

export function emailKabarSiap(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && dariKabar())
}

export async function kirimEmailDiterima(
  kabar: KabarDiterima,
  permintaanId: string,
): Promise<void> {
  const kepada = kabar.email.trim()
  if (!kepada || !emailKabarSiap()) return
  const kunci = process.env.RESEND_API_KEY?.trim()
  const dari = dariKabar()
  if (!kunci || !dari) return
  const email: EmailKabar = buatEmailDiterima(kabar, alamatAplikasi())
  const hasil = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${kunci}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `diterima-${permintaanId}`,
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
