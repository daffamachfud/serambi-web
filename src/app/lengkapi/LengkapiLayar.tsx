'use client'

import { useState, useTransition } from 'react'
import { Check } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { Group } from '@/components/ui/Group'
import {
  jenisSah,
  namaSah,
  rapikanNama,
  waSah,
  type JenisAkun,
} from '@/lib/domain/profil'
import { keluar } from '@/server/actions/masuk'
import { simpanProfilAwal } from '@/server/actions/profil'
import { KepalaMasuk } from '@/app/masuk/KepalaMasuk'

type Langkah = 'nama' | 'jenis' | 'wa'

type Props = {
  namaAwal: string
}

export function LengkapiLayar({ namaAwal }: Props) {
  const [langkah, setLangkah] = useState<Langkah>('nama')
  const [nama, setNama] = useState(namaAwal)
  const [jenis, setJenis] = useState<JenisAkun | null>(null)
  const [noWa, setNoWa] = useState('')
  const [pesan, setPesan] = useState<string | null>(null)
  const [pending, mulai] = useTransition()

  const namaBersih = rapikanNama(nama)
  const namaOk = namaSah(namaBersih)
  const waOk = waSah(noWa)

  function lanjutNama() {
    if (!namaOk) {
      setPesan('Nama panggilan belum benar')
      return
    }
    setPesan(null)
    setLangkah('jenis')
  }

  function lanjutJenis() {
    if (!jenis) {
      setPesan('Pilih Ikhwan atau Akhwat')
      return
    }
    setPesan(null)
    setLangkah('wa')
  }

  function selesai() {
    if (!namaOk || !jenis || !waOk || pending) return
    setPesan(null)
    mulai(async () => {
      const hasil = await simpanProfilAwal({
        nama: namaBersih,
        jenis,
        noWa,
      })
      if (hasil && !hasil.ok) {
        setPesan(hasil.pesan)
      }
    })
  }

  if (langkah === 'jenis') {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-bg">
        <KepalaMasuk
          kiri="Nama"
          langkah="2 dari 3"
          onKiri={() => {
            setPesan(null)
            setLangkah('nama')
          }}
        />
        <div className="px-4 pt-3">
          <h1 className="t1">Kamu ikhwan atau akhwat?</h1>
        </div>
        <div className="mt-4">
          <Group catatan="Dipakai supaya halaqah yang kamu ikuti sesuai. Bisa diubah nanti.">
            {(
              [
                ['ikhwan', 'Ikhwan', 'Untuk halaqah ikhwan atau campur'],
                ['akhwat', 'Akhwat', 'Untuk halaqah akhwat atau campur'],
              ] as const
            ).map(([nilai, judul, subjudul]) => (
              <button
                key={nilai}
                type="button"
                onClick={() => {
                  setJenis(nilai)
                  setPesan(null)
                }}
                className="flex min-h-[var(--sentuh)] w-full items-center gap-3 border-b border-garis px-4 py-3 text-left last:border-b-0"
              >
                <span className="min-w-0 flex-1">
                  <span className="bd block text-teks">{judul}</span>
                  <span className="fn block text-sek">{subjudul}</span>
                </span>
                {jenis === nilai ? (
                  <Check size={20} className="text-tint" aria-hidden />
                ) : null}
              </button>
            ))}
          </Group>
          <p
            role="status"
            className={`fn min-h-[18px] px-8 pt-2 ${pesan ? 'text-merah' : 'text-sek'}`}
          >
            {pesan}
          </p>
        </div>
        <div className="px-4 pt-3">
          <Button
            disabled={!jenisSah(jenis ?? '') || pending}
            className="disabled:bg-isi disabled:text-sek disabled:opacity-100"
            onClick={lanjutJenis}
          >
            Lanjut
          </Button>
        </div>
      </main>
    )
  }

  if (langkah === 'wa') {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-bg">
        <KepalaMasuk
          kiri="Jenis"
          langkah="3 dari 3"
          onKiri={() => {
            setPesan(null)
            setLangkah('jenis')
          }}
        />
        <form
          className="flex flex-1 flex-col"
          onSubmit={(event) => {
            event.preventDefault()
            selesai()
          }}
        >
          <div className="px-4 pt-3">
            <h1 className="t1">Nomor WhatsApp</h1>
          </div>
          <div className="mt-4">
            <Group judul="WhatsApp" catatan="Boleh dikosongkan. Nomor ini belum diverifikasi.">
              <label className="block">
                <span className="sr-only">Nomor WhatsApp</span>
                <input
                  type="tel"
                  name="wa"
                  autoComplete="tel"
                  autoFocus
                  inputMode="tel"
                  placeholder="0812 5550 1234"
                  value={noWa}
                  onChange={(event) => {
                    setNoWa(event.target.value)
                    setPesan(null)
                  }}
                  className="min-h-[52px] w-full bg-transparent px-4 t3 font-semibold text-teks outline-none placeholder:font-normal placeholder:text-ter"
                />
              </label>
            </Group>
            <p
              role="status"
              className={`fn min-h-[18px] px-8 pt-2 ${
                (!waOk && noWa) || pesan ? 'text-merah' : 'text-sek'
              }`}
            >
              {!waOk && noWa ? 'Nomor WhatsApp belum benar.' : pesan}
            </p>
          </div>
          <div className="px-4 pt-3">
            <Button
              type="submit"
              disabled={!waOk || pending}
              className="disabled:bg-isi disabled:text-sek disabled:opacity-100"
            >
              Selesai
            </Button>
          </div>
        </form>
      </main>
    )
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-bg">
      <KepalaMasuk
        kiri="Keluar"
        langkah="1 dari 3"
        onKiri={() => {
          mulai(async () => {
            await keluar()
          })
        }}
      />
      <form
        className="flex flex-1 flex-col"
        onSubmit={(event) => {
          event.preventDefault()
          lanjutNama()
        }}
      >
        <div className="px-4 pt-3">
          <h1 className="t1">Mau dipanggil siapa?</h1>
        </div>
        <div className="mt-4">
          <Group catatan="Terlihat oleh host halaqah.">
            <label className="flex min-h-[52px] items-center gap-3 px-4">
              <span className="bd shrink-0 text-teks">Nama panggilan</span>
              <input
                type="text"
                name="nama"
                autoComplete="nickname"
                autoFocus
                placeholder="Nama"
                value={nama}
                onChange={(event) => {
                  setNama(event.target.value)
                  setPesan(null)
                }}
                className="min-w-0 flex-1 bg-transparent text-right bd text-teks outline-none placeholder:text-ter"
              />
            </label>
          </Group>
            <p
              role="status"
              className={`fn min-h-[18px] px-8 pt-2 ${
                (Boolean(nama) && !namaOk) || pesan ? 'text-merah' : 'text-sek'
              }`}
            >
              {Boolean(nama) && !namaOk
                ? 'Nama panggilan belum benar.'
                : pesan}
            </p>
        </div>
        <div className="px-4 pt-3">
          <Button
            type="submit"
            disabled={!namaOk || pending}
            className="disabled:bg-isi disabled:text-sek disabled:opacity-100"
          >
            Lanjut
          </Button>
        </div>
      </form>
    </main>
  )
}
