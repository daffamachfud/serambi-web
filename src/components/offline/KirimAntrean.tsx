'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/components/ui/Toast'
import { adaTertunda, kirimTertunda } from './antrean'

const JEDA_PERIKSA = 30_000

async function tersambung(): Promise<boolean> {
  try {
    const r = await fetch('/manifest.webmanifest', {
      method: 'HEAD',
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    })
    return r.ok
  } catch {
    return false
  }
}

export function KirimAntrean({ pengguna }: { pengguna: string }) {
  const router = useRouter()
  const { tampilkan } = useToast()

  useEffect(() => {
    let berjalan = false
    let selesai = false
    let disegarkan = false

    async function periksa() {
      if (berjalan || !navigator.onLine) return
      if (document.visibilityState !== 'visible') return
      // Halaman dari simpanan perlu diganti data terbaru begitu ada sinyal.
      const usang =
        !disegarkan && Boolean(document.documentElement.dataset.offline)
      if (!usang && !adaTertunda(pengguna)) return

      berjalan = true
      try {
        if (!(await tersambung())) return
        const { terkirim, ditolak } = await kirimTertunda(pengguna)
        if (selesai) return
        if (ditolak.length > 0) {
          tampilkan(`${ditolak.length} isian tidak terkirim. ${ditolak[0]}`)
        } else if (terkirim > 0) {
          tampilkan('Isian dari perangkat sudah terkirim')
        }
        if (usang || terkirim > 0 || ditolak.length > 0) {
          disegarkan = true
          router.refresh()
        }
      } finally {
        berjalan = false
      }
    }

    void periksa()
    const jeda = window.setInterval(periksa, JEDA_PERIKSA)
    window.addEventListener('online', periksa)
    document.addEventListener('visibilitychange', periksa)
    return () => {
      selesai = true
      window.clearInterval(jeda)
      window.removeEventListener('online', periksa)
      document.removeEventListener('visibilitychange', periksa)
    }
  }, [pengguna, router, tampilkan])

  return null
}
