export type KabarDiterima = {
  email: string
  nama: string
  halaqahId: string
  halaqah: string
}

export type EmailKabar = {
  judul: string
  teks: string
  html: string
}

function escapeHtml(teks: string): string {
  return teks
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function jumlahPermintaanMasuk(
  daftar: { peran?: string; jumlahPermintaan?: number }[],
): number {
  return daftar.reduce(
    (n, h) => n + (h.peran === 'host' ? (h.jumlahPermintaan ?? 0) : 0),
    0,
  )
}

export function labelLencana(jumlah: number): string {
  if (jumlah <= 0) return ''
  return jumlah > 9 ? '9+' : String(jumlah)
}

export function buatEmailDiterima(
  kabar: KabarDiterima,
  alamat: string,
): EmailKabar {
  const dasar = alamat.replace(/\/+$/, '')
  const tautan = `${dasar}/halaqah/${encodeURIComponent(kabar.halaqahId)}`
  const nama = kabar.nama.replace(/[\r\n]+/g, ' ')
  const namaHalaqah = kabar.halaqah.replace(/[\r\n]+/g, ' ')
  const kalimat = `Permintaan bergabung ke ${namaHalaqah} sudah diterima. Kamu sudah bisa mengisi amalan di halaqah ini.`
  const judul = 'Permintaan kamu diterima'
  const teks = [
    `Assalamualaikum, ${nama}.`,
    '',
    kalimat,
    '',
    `Buka halaqah: ${tautan}`,
  ].join('\n')
  const html = `<!doctype html>
<html lang="id"><body style="margin:0;padding:24px;background:#f5f1e8;color:#14213d;font-family:Arial,sans-serif">
<div style="max-width:480px;margin:0 auto;padding:24px;background:#ffffff;border-radius:20px">
<p style="margin:0 0 16px">Assalamualaikum, ${escapeHtml(nama)}.</p>
<p style="margin:0 0 24px;line-height:1.5">${escapeHtml(kalimat)}</p>
<a href="${escapeHtml(tautan)}" style="display:inline-block;padding:14px 20px;background:#f0a33a;color:#14213d;border-radius:20px;text-decoration:none;font-weight:600">Buka halaqah</a>
</div></body></html>`
  return { judul, teks, html }
}
