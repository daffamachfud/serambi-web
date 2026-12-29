'use client'

import { useSyncExternalStore } from 'react'
import {
  bacaAntrean,
  buangEntri,
  entriTertunda,
  masihBerlaku,
  tambahEntri,
  tandaiTerkirim,
  type EntriAntrean,
} from '@/lib/domain/antrean'
import {
  aturUdzur,
  isiAmalan,
  isiPeriode,
  type HasilIsian,
} from '@/server/actions/isian'

const KUNCI = 'serambi-antrean'
const PERISTIWA = 'serambi-antrean'
const BATAS_KIRIM = 15_000

const kosong: EntriAntrean[] = []
let teksTerakhir: string | null = null
let isi: EntriAntrean[] = kosong

function baca(): EntriAntrean[] {
  let teks: string | null
  try {
    teks = window.localStorage.getItem(KUNCI)
  } catch {
    // Penyimpanan diblokir, antrean hanya hidup selama halaman terbuka.
    return isi
  }
  if (teks !== teksTerakhir) {
    teksTerakhir = teks
    isi = bacaAntrean(teks)
  }
  return isi
}

function tulis(daftar: EntriAntrean[]) {
  isi = daftar
  try {
    const teks = JSON.stringify(daftar)
    window.localStorage.setItem(KUNCI, teks)
    teksTerakhir = teks
  } catch {
    // Lihat catatan di fungsi baca.
  }
  window.dispatchEvent(new Event(PERISTIWA))
}

function langganan(ubah: () => void) {
  window.addEventListener('storage', ubah)
  window.addEventListener(PERISTIWA, ubah)
  return () => {
    window.removeEventListener('storage', ubah)
    window.removeEventListener(PERISTIWA, ubah)
  }
}

export function useAntrean(): EntriAntrean[] {
  return useSyncExternalStore(langganan, baca, () => kosong)
}

function langgananSambungan(ubah: () => void) {
  window.addEventListener('online', ubah)
  window.addEventListener('offline', ubah)
  return () => {
    window.removeEventListener('online', ubah)
    window.removeEventListener('offline', ubah)
  }
}

export function useTersambung(): boolean {
  return useSyncExternalStore(
    langgananSambungan,
    () => navigator.onLine,
    () => true,
  )
}

export function catatEntri(
  baru: Pick<EntriAntrean, 'pengguna' | 'perubahan' | 'muatan'>,
): EntriAntrean {
  const hasil = tambahEntri(baca(), baru, Date.now())
  tulis(hasil.daftar)
  return hasil.entri
}

export function adaTertunda(pengguna: string): boolean {
  return entriTertunda(baca(), pengguna).length > 0
}

// Semua pengiriman lewat satu barisan supaya isian lama tidak menimpa yang baru.
let barisan: Promise<unknown> = Promise.resolve()

export function antre<T>(kerja: () => Promise<T>): Promise<T> {
  const hasil = barisan.then(kerja)
  barisan = hasil.catch(() => undefined)
  return hasil
}

function jalankan({ muatan: m }: EntriAntrean): Promise<HasilIsian> {
  if (m.aksi === 'isian') {
    const { halaqahId, amalanId, hari, kode } = m
    return isiAmalan({ halaqahId, amalanId, hari, kode })
  }
  if (m.aksi === 'periode') {
    const { halaqahId, amalanId, hari, angka } = m
    return isiPeriode({ halaqahId, amalanId, hari, angka })
  }
  const { halaqahId, hari, aktif } = m
  return aturUdzur({ halaqahId, hari, aktif })
}

export type HasilKirim =
  | { jenis: 'terkirim' }
  | { jenis: 'tertunda' }
  | { jenis: 'ditolak'; pesan: string }

export async function kirimEntri(entri: EntriAntrean): Promise<HasilKirim> {
  if (!navigator.onLine) return { jenis: 'tertunda' }
  let batas: number | undefined
  try {
    const hasil = await Promise.race([
      jalankan(entri),
      new Promise<never>((_, gagal) => {
        batas = window.setTimeout(
          () => gagal(new Error('Terlalu lama')),
          BATAS_KIRIM,
        )
      }),
    ])
    if (hasil.ok) {
      tulis(tandaiTerkirim(baca(), entri))
      return { jenis: 'terkirim' }
    }
    if (hasil.ulang) return { jenis: 'tertunda' }
    tulis(buangEntri(baca(), entri))
    return { jenis: 'ditolak', pesan: hasil.pesan }
  } catch {
    return { jenis: 'tertunda' }
  } finally {
    window.clearTimeout(batas)
  }
}

export function kirimTertunda(
  pengguna: string,
): Promise<{ terkirim: number; ditolak: string[] }> {
  return antre(async () => {
    const ditolak: string[] = []
    let terkirim = 0
    for (const entri of entriTertunda(baca(), pengguna)) {
      if (!masihBerlaku(baca(), entri)) continue
      const hasil = await kirimEntri(entri)
      if (hasil.jenis === 'tertunda') break
      if (hasil.jenis === 'ditolak') ditolak.push(hasil.pesan)
      else terkirim++
    }
    return { terkirim, ditolak }
  })
}

// Dipanggil di layar masuk. Isian yang belum terkirim tetap disimpan dan hanya
// dikirim kalau pengguna yang sama masuk lagi.
export async function bersihkanPerangkat() {
  const tertunda = baca().filter((e) => !e.terkirim)
  if (tertunda.length !== baca().length) tulis(tertunda)
  if (!('caches' in window)) return
  const nama = await caches.keys()
  await Promise.all(
    nama
      .filter((n) => n.startsWith('serambi-halaman'))
      .map((n) => caches.delete(n)),
  )
}
