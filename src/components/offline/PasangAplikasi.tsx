'use client'

import { useState } from 'react'
import { DeviceMobile } from '@phosphor-icons/react/dist/ssr'
import { Group } from '@/components/ui/Group'
import { Row } from '@/components/ui/Row'
import { Sheet } from '@/components/ui/Sheet'
import {
  tandaiPetunjuk,
  tawarkanPasang,
  useCaraPasang,
  usePetunjukSelesai,
  type CaraPasang,
} from './pasang'

const LANGKAH: Record<Exclude<CaraPasang, 'langsung'>, string[]> = {
  iphone: [
    'Buka halaman ini di Safari.',
    'Ketuk tombol Bagikan, yaitu kotak dengan panah ke atas.',
    'Pilih Tambah ke Layar Utama, lalu ketuk Tambah.',
    'Buka Serambi dari layar utama, lalu masuk sekali lagi.',
  ],
  android: [
    'Buka halaman ini di Chrome.',
    'Ketuk menu titik tiga di kanan atas.',
    'Pilih Tambahkan ke layar utama, lalu ketuk Instal.',
  ],
}

function LembarPasang({
  cara,
  onTutup,
}: {
  cara: Exclude<CaraPasang, 'langsung'>
  onTutup: () => void
}) {
  return (
    <Sheet terbuka judul="Pasang di layar utama" kiri="Tutup" onTutup={onTutup}>
      <ol className="flex flex-col gap-3 pt-2">
        {LANGKAH[cara].map((l, i) => (
          <li key={l} className="flex items-start gap-3">
            <span
              aria-hidden
              className="sh flex size-7 shrink-0 items-center justify-center rounded-full bg-isi font-semibold tabular-nums"
            >
              {i + 1}
            </span>
            <span className="bd pt-0.5">{l}</span>
          </li>
        ))}
      </ol>
    </Sheet>
  )
}

function usePasang() {
  const cara = useCaraPasang()
  const [terbuka, setTerbuka] = useState(false)
  return {
    cara,
    mulai: () => {
      if (cara === 'langsung') void tawarkanPasang()
      else setTerbuka(true)
    },
    lembar: (onTutup?: () => void) =>
      terbuka && cara && cara !== 'langsung' ? (
        <LembarPasang
          cara={cara}
          onTutup={() => {
            setTerbuka(false)
            onTutup?.()
          }}
        />
      ) : null,
  }
}

// Muncul sekali di Hari ini setelah pengguna mulai mengisi.
export function KartuPasang() {
  const { cara, mulai, lembar } = usePasang()
  const selesai = usePetunjukSelesai()
  if (!cara || selesai) return null
  return (
    <>
      <section className="squircle flex items-start gap-3 bg-kartu px-4 py-3">
        <DeviceMobile
          size={24}
          className="mt-0.5 shrink-0 text-tint"
          aria-hidden
        />
        <div className="min-w-0 flex-1">
          <h2 className="bd font-semibold">Pasang Serambi di layar utama</h2>
          <p className="fn text-sek">
            Lebih cepat dibuka dan tetap bisa mengisi saat offline.
          </p>
          <div className="-mb-2 flex gap-5">
            <button
              type="button"
              className="hl min-h-[var(--sentuh)] text-tint"
              onClick={() => {
                if (cara === 'langsung') tandaiPetunjuk()
                mulai()
              }}
            >
              Pasang
            </button>
            <button
              type="button"
              className="bd min-h-[var(--sentuh)] text-sek"
              onClick={tandaiPetunjuk}
            >
              Nanti saja
            </button>
          </div>
        </div>
      </section>
      {lembar(tandaiPetunjuk)}
    </>
  )
}

export function BarisPasang() {
  const { cara, mulai, lembar } = usePasang()
  if (!cara) return null
  return (
    <>
      <Group
        className="mx-4"
        catatan="Lebih cepat dibuka dan tetap bisa mengisi saat offline."
      >
        <Row
          judul="Pasang di layar utama"
          sorot
          kiri={<DeviceMobile size={24} className="text-tint" aria-hidden />}
          onClick={mulai}
        />
      </Group>
      {lembar()}
    </>
  )
}
