'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { HasilHalaqah } from '@/server/actions/halaqah'

export function useAksi() {
  const router = useRouter()
  const [pending, mulai] = useTransition()
  const [pesan, setPesan] = useState('')

  function jalankan(
    aksi: () => Promise<HasilHalaqah>,
    selesai?: (hasil: { ok: true; id?: string }) => void,
  ) {
    if (pending) return
    setPesan('')
    mulai(async () => {
      try {
        const hasil = await aksi()
        if (!hasil.ok) {
          setPesan(hasil.pesan)
          return
        }
        selesai?.(hasil)
        router.refresh()
      } catch {
        setPesan('Perubahan belum tersimpan. Coba lagi.')
      }
    })
  }

  return { pending, pesan, setPesan, jalankan, router }
}
