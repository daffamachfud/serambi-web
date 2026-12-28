'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { HasilHalaqah } from '@/server/actions/halaqah'

// `antre` menerima aksi baru selagi yang lama disimpan. Next menjalankan Server
// Action berurutan, jadi cocok untuk pengaturan yang tersimpan satu per satu.
export function useAksi({ antre = false } = {}) {
  const router = useRouter()
  const [pending, mulai] = useTransition()
  const [pesan, setPesan] = useState('')

  function jalankan(
    aksi: () => Promise<HasilHalaqah>,
    selesai?: (hasil: { ok: true; id?: string }) => void,
  ) {
    if (pending && !antre) return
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
