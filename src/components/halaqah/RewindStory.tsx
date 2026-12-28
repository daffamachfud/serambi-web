'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { X } from '@phosphor-icons/react/dist/ssr'
import { useToast } from '@/components/ui/Toast'
import { pathBulan } from '@/lib/domain/bulan'
import { persen } from '@/lib/domain/rekap'
import type { Blok, WarnaRewind } from '@/lib/domain/rewind'
import { gambarRewind, gayaTeks, TINTA } from './gambar-rewind'

function IsiBlok({ blok, warna }: { blok: Blok; warna: WarnaRewind }) {
  if (blok.jenis === 'jarak') {
    return <div aria-hidden style={{ height: blok.tinggi }} />
  }
  if (blok.jenis === 'batang') {
    return (
      <div className="fn pb-2.5">
        <p className="flex justify-between gap-3">
          <span className="min-w-0 truncate">{blok.nama}</span>
          <span className="tabular-nums">{persen(blok.nilai)}</span>
        </p>
        <span
          aria-hidden
          className="mt-1 block h-1.5 overflow-hidden rounded-full bg-white/20"
        >
          <span
            className="block h-full rounded-full"
            style={{ width: persen(blok.nilai), background: warna.terang }}
          />
        </span>
      </div>
    )
  }
  const g = gayaTeks[blok.jenis]
  const Tag = blok.jenis === 'judul' || blok.jenis === 'nama' ? 'h2' : 'p'
  return (
    <Tag
      className="break-words tabular-nums"
      style={{
        fontSize: g.ukuran,
        lineHeight: `${g.tinggi}px`,
        fontWeight: g.tebal,
        opacity: g.alfa,
      }}
    >
      {blok.isi}
    </Tag>
  )
}

export function RewindStory({
  judul,
  berkas,
  halaman,
  warna,
  tutup,
}: {
  judul: string
  berkas: string
  halaman: Blok[][]
  warna: WarnaRewind
  tutup: string
}) {
  const router = useRouter()
  const { tampilkan } = useToast()
  const [ke, setKe] = useState(0)
  const [sibuk, setSibuk] = useState(false)
  const akhir = halaman.length - 1
  const tanggalBulan = ke % 2 ? 6 : 24
  const alfaBulan = ke === 0 ? 0.9 : 0.16

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') router.push(tutup)
      if (e.key === 'ArrowRight') setKe((n) => Math.min(akhir, n + 1))
      if (e.key === 'ArrowLeft') setKe((n) => Math.max(0, n - 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [akhir, router, tutup])

  async function bagikan() {
    setSibuk(true)
    try {
      const gambar = await gambarRewind(
        halaman[ke]!,
        warna,
        tanggalBulan,
        alfaBulan,
      )
      const file = new File([gambar], `${berkas}-${ke + 1}.png`, {
        type: 'image/png',
      })
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] })
      } else {
        const url = URL.createObjectURL(gambar)
        const a = document.createElement('a')
        a.href = url
        a.download = file.name
        a.click()
        window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
        tampilkan('Gambar tersimpan. Pasang lewat status WhatsApp')
      }
    } catch (error) {
      // Pengguna menutup lembar bagikan.
      if (error instanceof DOMException && error.name === 'AbortError') return
      tampilkan('Gambar belum bisa dibagikan. Coba lagi')
    } finally {
      setSibuk(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={judul}
      className="fixed inset-0 z-40 flex justify-center"
      style={{ background: warna.latar, color: TINTA }}
    >
      <div className="relative flex w-full max-w-lg flex-col overflow-hidden px-5 pt-[calc(env(safe-area-inset-top)+12px)] pb-[calc(env(safe-area-inset-bottom)+20px)]">
        <svg
          aria-hidden
          width="260"
          height="260"
          viewBox="-130 -130 260 260"
          className="pointer-events-none absolute -right-16 bottom-28"
          style={{ opacity: alfaBulan }}
        >
          <circle r="120" fill={warna.gelap} />
          <path d={pathBulan(tanggalBulan, 120)} fill={warna.terang} />
        </svg>

        <div aria-hidden className="flex gap-1">
          {halaman.map((_, i) => (
            <span
              key={i}
              className="h-[3px] flex-1 rounded-full"
              style={{ background: TINTA, opacity: i <= ke ? 1 : 0.3 }}
            />
          ))}
        </div>
        <div className="relative flex items-center justify-between gap-3 pt-2">
          <h1 className="fn font-semibold">{judul}</h1>
          <Link
            href={tutup}
            aria-label="Tutup"
            className="-mr-3 inline-flex min-h-[var(--sentuh)] min-w-[var(--sentuh)] items-center justify-center"
          >
            <X size={20} weight="bold" aria-hidden />
          </Link>
        </div>

        <div className="relative min-h-0 flex-1 overflow-y-auto">
          <div className="relative min-h-full pt-4 pb-6">
            <div aria-live="polite">
              <p className="sr-only">
                Halaman {ke + 1} dari {halaman.length}
              </p>
              {halaman[ke]!.map((b, i) => (
                <IsiBlok key={`${ke}-${i}`} blok={b} warna={warna} />
              ))}
            </div>
            <button
              type="button"
              aria-label="Halaman sebelumnya"
              disabled={ke === 0}
              onClick={() => setKe(ke - 1)}
              className="absolute inset-y-0 left-0 w-[35%]"
            />
            <button
              type="button"
              aria-label="Halaman berikutnya"
              disabled={ke === akhir}
              onClick={() => setKe(ke + 1)}
              className="absolute inset-y-0 right-0 w-[65%]"
            />
          </div>
        </div>

        <button
          type="button"
          disabled={sibuk}
          onClick={bagikan}
          className="hl relative mt-3 min-h-[var(--tinggi-tombol)] shrink-0 rounded-[var(--radius-tombol)] bg-[#F0A33A] text-[#14213D] disabled:opacity-60"
        >
          Bagikan ke status WA
        </button>
      </div>
    </div>
  )
}
