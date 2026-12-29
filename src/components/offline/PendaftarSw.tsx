'use client'

import { useEffect } from 'react'
import { dengarkanTawaran } from './pasang'

export function PendaftarSw() {
  useEffect(() => dengarkanTawaran(), [])

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    if (process.env.NODE_ENV === 'production') {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .catch(() => undefined)
      return
    }
    // Saat pengembangan, simpanan lama membuat perubahan kode tidak terlihat.
    navigator.serviceWorker
      .getRegistrations()
      .then((semua) => semua.forEach((r) => void r.unregister()))
      .catch(() => undefined)
  }, [])

  return null
}

// Pindah halaman di dalam aplikasi tidak memuat HTML, jadi service worker
// diminta menyimpan halaman Hari ini beserta berkas yang sudah dipakai.
export function simpanHalamanOffline(url: string) {
  if (process.env.NODE_ENV !== 'production') return
  if (!('serviceWorker' in navigator)) return
  navigator.serviceWorker.ready
    .then((r) =>
      r.active?.postMessage({
        jenis: 'simpan-halaman',
        url,
        aset: performance
          .getEntriesByType('resource')
          .map((e) => e.name)
          .filter((n) => n.startsWith(`${location.origin}/_next/static/`)),
      }),
    )
    .catch(() => undefined)
}
