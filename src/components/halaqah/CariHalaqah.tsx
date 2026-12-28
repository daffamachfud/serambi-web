'use client'

import { useEffect, useRef, useState } from 'react'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { EmptyState } from '@/components/ui/EmptyState'
import { Group } from '@/components/ui/Group'
import type { RingkasHalaqah } from '@/lib/domain/halaqah'
import { cariHalaqahAksi } from '@/server/actions/cari-halaqah'
import { BarisHalaqah } from './EmblemHalaqah'

export function CariHalaqah({ awal }: { awal: RingkasHalaqah[] }) {
  const [kata, setKata] = useState('')
  const [hasil, setHasil] = useState(awal)
  const [pesan, setPesan] = useState('')
  const [memuat, setMemuat] = useState(false)
  const urutan = useRef(0)
  const pertama = useRef(true)

  useEffect(() => {
    if (pertama.current) {
      pertama.current = false
      return
    }
    const sekarang = ++urutan.current
    const timer = window.setTimeout(async () => {
      try {
        const respons = await cariHalaqahAksi(kata)
        if (sekarang !== urutan.current) return
        if (respons.ok) {
          setHasil(respons.daftar)
          setPesan('')
        } else {
          setPesan(respons.pesan)
        }
      } catch {
        if (sekarang === urutan.current) {
          setPesan('Pencarian belum berhasil. Coba lagi.')
        }
      } finally {
        if (sekarang === urutan.current) setMemuat(false)
      }
    }, 250)
    return () => window.clearTimeout(timer)
  }, [kata, awal])

  return (
    <div className="flex flex-col gap-4 px-4 pt-3 pb-6">
      <label className="flex min-h-[44px] items-center gap-2 rounded-[10px] bg-isi px-3">
        <MagnifyingGlass size={20} className="shrink-0 text-sek" aria-hidden />
        <span className="sr-only">Cari halaqah</span>
        <input
          type="search"
          value={kata}
          maxLength={80}
          onChange={(e) => {
            urutan.current += 1
            setKata(e.target.value)
            setMemuat(true)
          }}
          placeholder="Nama halaqah atau daerah"
          className="min-w-0 flex-1 bg-transparent bd text-teks outline-none placeholder:text-sek"
        />
      </label>
      <div aria-live="polite" aria-busy={memuat}>
        {pesan ? (
          <p role="alert" className="sh text-merah">
            {pesan}
          </p>
        ) : hasil.length > 0 ? (
          <Group catatan="Halaqah tersembunyi tidak muncul di sini.">
            {hasil.map((h) => (
              <BarisHalaqah
                key={h.id}
                h={h}
                subjudul={[h.lokasi, h.tampil].filter(Boolean).join(', ')}
                nilai={h.menunggu ? 'Menunggu' : undefined}
              />
            ))}
          </Group>
        ) : (
          <EmptyState
            judul="Tidak ada halaqah"
            kalimat={
              kata.trim()
                ? 'Tidak ketemu. Halaqahmu mungkin tersembunyi, minta tautannya ke murabbi.'
                : 'Minta tautan langsung dari murabbimu, atau buka halaqah baru.'
            }
          />
        )}
      </div>
    </div>
  )
}
