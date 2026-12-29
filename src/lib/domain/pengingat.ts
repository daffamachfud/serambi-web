import { hijriah, labelHijriah, type GeserBulan } from './hijriah'
import { hariAmalan, type LokasiHalaqah } from './maghrib'
import type { DaftarAmalan } from './types'
import { tambahHari, tanggalDiZona } from './waktu'

export type KandidatPengingat = LokasiHalaqah & {
  profileId: string
  email: string
  nama: string
  halaqahId: string
  halaqah: string
  geserBulan: GeserBulan
  pengingat: string
  sudahIsi: string[]
  udzur: string[]
  selesai: string[]
  daftar: (DaftarAmalan & { adaAmalan: boolean })[]
}

export type TujuanPengingat = {
  halaqahId: string
  halaqah: string
  hari: string
  geserBulan: GeserBulan
}

export type EmailPengingat = {
  judul: string
  teks: string
  html: string
}

function selisihZona(instan: number, zona: string): number {
  const bagian = new Intl.DateTimeFormat('en-CA', {
    timeZone: zona,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(instan))
  const ambil = (t: Intl.DateTimeFormatPartTypes) =>
    Number(bagian.find((p) => p.type === t)?.value ?? 0)
  const lokal = Date.UTC(
    ambil('year'),
    ambil('month') - 1,
    ambil('day'),
    ambil('hour'),
    ambil('minute'),
    ambil('second'),
  )
  return lokal - Math.floor(instan / 1000) * 1000
}

export function instanLokal(tanggal: string, jam: string, zona: string): Date {
  const cocok = /^(\d{2}):(\d{2})/.exec(jam)
  if (!cocok) throw new Error('Jam pengingat belum benar')
  const dasar = Date.parse(`${tanggal}T${cocok[1]}:${cocok[2]}:00Z`)
  const awal = dasar - selisihZona(dasar, zona)
  return new Date(dasar - selisihZona(awal, zona))
}

// Pengingat masih dikirim sampai 2 jam setelah jadwal kalau penjadwal terlambat.
export const JENDELA_PENGINGAT_MS = 2 * 60 * 60 * 1000

export function hariPengingat(
  sekarang: Date,
  k: KandidatPengingat,
): string | null {
  const lokal = tanggalDiZona(sekarang, k.zonaWaktu)
  for (const tanggal of [lokal, tambahHari(lokal, -1)]) {
    const jadwal = instanLokal(tanggal, k.pengingat, k.zonaWaktu)
    const beda = sekarang.getTime() - jadwal.getTime()
    if (beda < 0 || beda >= JENDELA_PENGINGAT_MS) continue

    const hari = hariAmalan(sekarang, k)
    if (hariAmalan(jadwal, k) !== hari) return null
    if (
      k.sudahIsi.includes(hari) ||
      k.udzur.includes(hari) ||
      k.selesai.includes(hari)
    ) {
      return null
    }
    const bulan = hijriah(hari, k).bulan
    const daftar =
      k.daftar.find((d) => d.bulanHijriah === bulan) ??
      k.daftar.find((d) => d.bulanHijriah === null)
    return daftar?.adaAmalan ? hari : null
  }
  return null
}

function escapeHtml(teks: string): string {
  return teks
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function buatEmailPengingat(
  nama: string,
  tujuan: TujuanPengingat,
  alamat: string,
  uji = false,
): EmailPengingat {
  const dasar = alamat.replace(/\/+$/, '')
  const tautan = `${dasar}/hari-ini?halaqah=${encodeURIComponent(tujuan.halaqahId)}`
  const profil = `${dasar}/profil`
  const tanggal = labelHijriah(hijriah(tujuan.hari, tujuan))
  const namaHalaqah = tujuan.halaqah.replace(/[\r\n]+/g, ' ')
  const judul = `${uji ? '[Uji coba] ' : ''}Pengingat amalan ${namaHalaqah}`
  const kalimat = uji
    ? `Ini contoh pengingat untuk mengisi amalan di ${namaHalaqah}.`
    : `Kamu belum mengisi amalan di ${namaHalaqah} untuk ${tanggal}.`
  const tutup =
    'Kamu bisa mematikan pengingat email melalui halaman Profil di Serambi.'
  const teks = [
    `Assalamualaikum, ${nama}.`,
    '',
    kalimat,
    '',
    `Isi amalan: ${tautan}`,
    '',
    tutup,
    profil,
  ].join('\n')
  const html = `<!doctype html>
<html lang="id"><body style="margin:0;padding:24px;background:#f5f1e8;color:#14213d;font-family:Arial,sans-serif">
<div style="max-width:480px;margin:0 auto;padding:24px;background:#ffffff;border-radius:20px">
<p style="margin:0 0 16px">Assalamualaikum, ${escapeHtml(nama)}.</p>
<p style="margin:0 0 24px;line-height:1.5">${escapeHtml(kalimat)}</p>
<a href="${escapeHtml(tautan)}" style="display:inline-block;padding:14px 20px;background:#f0a33a;color:#14213d;border-radius:20px;text-decoration:none;font-weight:600">Isi amalan</a>
<p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:#55617a">${tutup} <a href="${escapeHtml(profil)}" style="color:#8a5200">Buka Profil</a></p>
</div></body></html>`
  return { judul, teks, html }
}
