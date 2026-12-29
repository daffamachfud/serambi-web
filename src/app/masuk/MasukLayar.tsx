'use client'

import { useEffect, useState, useTransition } from 'react'
import { FaseBulan } from '@/components/halaqah/FaseBulan'
import { bersihkanPerangkat } from '@/components/offline/antrean'
import { Button } from '@/components/ui/Button'
import { Group } from '@/components/ui/Group'
import { useToast } from '@/components/ui/Toast'
import { emailSah, rapikanEmail } from '@/lib/auth/email'
import { JEDA_KIRIM_ULANG, sisaJeda } from '@/lib/auth/jeda-otp'
import type { SuasanaLangit } from '@/lib/domain/hari-ini'
import { kirimKodeEmail, verifikasiKodeEmail } from '@/server/actions/masuk'
import { KepalaMasuk } from './KepalaMasuk'
import { KolomKode } from './KolomKode'

type Langkah = 'awal' | 'email' | 'kode'

const KUNCI_JEDA = 'serambi-jeda-otp'

function bacaJeda(): Record<string, number> {
  try {
    const mentah = sessionStorage.getItem(KUNCI_JEDA)
    if (!mentah) return {}
    const isi = JSON.parse(mentah) as unknown
    if (!isi || typeof isi !== 'object') return {}
    return Object.fromEntries(
      Object.entries(isi).filter(
        (entri): entri is [string, number] => typeof entri[1] === 'number',
      ),
    )
  } catch {
    return {}
  }
}

function catatJeda(email: string, mulai: number) {
  const isi = bacaJeda()
  isi[email] = mulai
  sessionStorage.setItem(KUNCI_JEDA, JSON.stringify(isi))
}

function sisaUntuk(email: string, sekarang = Date.now()): number {
  return sisaJeda(bacaJeda()[email], sekarang)
}

type Props = {
  lokal: boolean
  langit: SuasanaLangit
  tanggal: number
  labelHijriah: string
}

export function MasukLayar({ lokal, langit, tanggal, labelHijriah }: Props) {
  const { tampilkan } = useToast()
  const [langkah, setLangkah] = useState<Langkah>('awal')
  const [email, setEmail] = useState('')
  const [kode, setKode] = useState('')
  const [kodeLokal, setKodeLokal] = useState<string | null>(null)
  const [pesan, setPesan] = useState<string | null>(null)
  const [sisaKirim, setSisaKirim] = useState(0)
  const [pending, mulai] = useTransition()

  const emailBersih = rapikanEmail(email)
  const emailOk = emailSah(emailBersih)
  const kodePenuh = kode.length === 6
  const kodeSalah = langkah === 'kode' && pesan === 'Kode belum cocok'

  useEffect(() => {
    bersihkanPerangkat().catch(() => undefined)
  }, [])

  useEffect(() => {
    if (sisaKirim <= 0) return
    const id = window.setInterval(() => {
      setSisaKirim((nilai) => (nilai <= 1 ? 0 : nilai - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [sisaKirim])

  function kirim() {
    const sisa = sisaUntuk(emailBersih)
    if (sisa > 0) {
      setSisaKirim(sisa)
      setPesan(null)
      if (langkah !== 'kode') setLangkah('kode')
      return
    }
    setPesan(null)
    mulai(async () => {
      const hasil = await kirimKodeEmail({ email })
      if (!hasil.ok) {
        if (hasil.sisaDetik) {
          catatJeda(
            emailBersih,
            Date.now() - (JEDA_KIRIM_ULANG - hasil.sisaDetik) * 1000,
          )
          setSisaKirim(hasil.sisaDetik)
          setPesan(null)
          return
        }
        setPesan(hasil.pesan)
        return
      }
      catatJeda(emailBersih, Date.now())
      setKode('')
      setKodeLokal(hasil.kodeLokal ?? null)
      setLangkah('kode')
      setSisaKirim(JEDA_KIRIM_ULANG)
      tampilkan(
        hasil.kodeLokal
          ? 'Kode lokal sudah siap'
          : 'Kode sudah dikirim ke email kamu',
      )
    })
  }

  function verifikasi() {
    setPesan(null)
    mulai(async () => {
      const hasil = await verifikasiKodeEmail({ email, kode })
      if (hasil && !hasil.ok) {
        setPesan(hasil.pesan)
      }
    })
  }

  async function tempelKode() {
    try {
      const teks = await navigator.clipboard.readText()
      const angka = teks.replace(/\D/g, '').slice(0, 6)
      if (!angka) {
        tampilkan('Tidak ada kode di papan salin')
        return
      }
      setPesan(null)
      setKode(angka)
    } catch {
      tampilkan('Kode belum bisa ditempel')
    }
  }

  if (langkah === 'email') {
    const tampilSalah = Boolean(email) && !emailOk
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-bg">
        <KepalaMasuk
          kiri="Batal"
          langkah="1 dari 2"
          onKiri={() => {
            setPesan(null)
            setLangkah('awal')
          }}
        />
        <form
          className="flex flex-1 flex-col"
          onSubmit={(event) => {
            event.preventDefault()
            if (emailOk && !pending) kirim()
          }}
        >
          <div className="px-4 pt-3">
            <h1 className="t1">Masuk</h1>
          </div>
          <div className="mt-4">
            <Group judul="Email">
              <label className="block">
                <span className="sr-only">Email</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  autoFocus
                  inputMode="email"
                  placeholder="nama@contoh.com"
                  value={email}
                  onChange={(event) => {
                    const nilai = event.target.value
                    setEmail(nilai)
                    setPesan(null)
                    setSisaKirim(sisaUntuk(rapikanEmail(nilai)))
                  }}
                  className="min-h-[52px] w-full bg-transparent px-4 t3 font-semibold text-teks outline-none placeholder:font-normal placeholder:text-ter"
                />
              </label>
            </Group>
            <p
              role="status"
              className={`fn min-h-[18px] px-8 pt-2 ${
                tampilSalah || (pesan && sisaKirim <= 0)
                  ? 'text-merah'
                  : 'text-sek'
              }`}
            >
              {tampilSalah
                ? 'Email belum benar.'
                : sisaKirim > 0
                  ? `Kirim ulang dalam ${sisaKirim} detik`
                  : (pesan ??
                    (lokal
                      ? 'Di pengembangan, kode muncul di layar berikutnya.'
                      : 'Kodenya kami kirim ke email kamu.'))}
            </p>
          </div>
          <div className="px-4 pt-3">
            <Button
              type="submit"
              disabled={!emailOk || pending || sisaKirim > 0}
              className="disabled:bg-isi disabled:text-sek disabled:opacity-100"
            >
              Kirim kode
            </Button>
          </div>
        </form>
      </main>
    )
  }

  if (langkah === 'kode') {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-bg">
        <KepalaMasuk
          kiri="Email"
          langkah="2 dari 2"
          onKiri={() => {
            setPesan(null)
            setKode('')
            setSisaKirim(sisaUntuk(emailBersih))
            setLangkah('email')
          }}
        />
        <form
          className="flex flex-1 flex-col"
          onSubmit={(event) => {
            event.preventDefault()
            if (kodePenuh && !pending) verifikasi()
          }}
        >
          <div className="px-4 pt-3">
            <h1 className="t1">Masukkan kode</h1>
            <p className="bd mt-1 text-sek">
              {kodeLokal
                ? `Kode untuk ${emailBersih}`
                : `Dikirim ke ${emailBersih}`}
            </p>
          </div>
          {kodeLokal ? (
            <p className="fn mx-4 mt-4 rounded-[var(--radius-kartu)] bg-kartu px-4 py-3 text-sek">
              Mode pengembangan. Kode untuk dicoba:{' '}
              <span className="hl text-teks">{kodeLokal}</span>
            </p>
          ) : null}
          <KolomKode
            nilai={kode}
            salah={kodeSalah}
            onUbah={(nilai) => {
              setKode(nilai)
              setPesan(null)
            }}
          />
          {kodeSalah || sisaKirim > 0 || pesan ? (
            <p
              role="status"
              className={`fn min-h-[18px] px-8 pt-1 text-center ${
                kodeSalah || (pesan && sisaKirim <= 0)
                  ? 'text-merah'
                  : 'text-sek'
              }`}
            >
              {kodeSalah
                ? 'Kode salah. Cek lagi, lalu ketik ulang.'
                : sisaKirim > 0
                  ? `Kirim ulang dalam ${sisaKirim} detik`
                  : pesan}
            </p>
          ) : (
            <button
              type="button"
              disabled={pending}
              onClick={kirim}
              className="fn mx-auto min-h-[var(--sentuh)] px-8 pt-1 text-center text-tint"
            >
              Kirim ulang kode
            </button>
          )}
          <div className="px-4 pt-3">
            <Button
              type="submit"
              disabled={!kodePenuh || pending || kodeSalah}
              className="disabled:bg-isi disabled:text-sek disabled:opacity-100"
            >
              Verifikasi
            </Button>
            <div className="mt-1 flex items-center justify-between">
              <button
                type="button"
                className="inline-flex min-h-[var(--sentuh)] items-center px-2 bd text-tint"
                onClick={() => {
                  setPesan(null)
                  setKode('')
                  setSisaKirim(sisaUntuk(emailBersih))
                  setLangkah('email')
                }}
              >
                Ganti email
              </button>
              <button
                type="button"
                className="inline-flex min-h-[var(--sentuh)] items-center px-2 bd text-tint"
                onClick={tempelKode}
              >
                Tempel kode
              </button>
            </div>
          </div>
        </form>
      </main>
    )
  }

  return (
    <main
      data-langit={langit}
      className="flex min-h-dvh w-full flex-col"
      style={{
        background: 'var(--langit)',
        color: 'var(--langit-teks)',
      }}
    >
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col px-6 pt-[max(2.75rem,env(safe-area-inset-top))]">
        <p
          className="fn text-center"
          style={{ color: 'var(--langit-teks2)' }}
        >
          Serambi
        </p>
        <div className="flex flex-1 flex-col items-center justify-center pb-8">
          <svg
            viewBox="-72 -72 144 144"
            className="h-[132px] w-[132px]"
            aria-hidden
          >
            <FaseBulan
              tanggal={tanggal}
              r={56}
              terang="var(--bulan-terang)"
              gelap="var(--bulan-gelap)"
            />
          </svg>
          <p
            className="fn mt-8 tabular-nums"
            style={{ color: 'var(--langit-teks2)' }}
          >
            {labelHijriah}
          </p>
          <h1 className="mt-3 max-w-[14ch] text-center text-[40px] font-extrabold leading-[1.05] tracking-[-0.04em]">
            Catat yaumiyyah berjamaah
          </h1>
          <p
            className="co mt-3 text-center"
            style={{ color: 'var(--langit-teks2)' }}
          >
            Untuk ukhuwah halaqahmu.
          </p>
        </div>
      </div>
      <div aria-hidden>
        {['g1', 'g2', 'g3'].map((garis) => (
          <div
            key={garis}
            className="h-2"
            style={{ background: `var(--${garis})` }}
          />
        ))}
      </div>
      <div
        className="px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4"
        style={{ background: 'var(--g3)' }}
      >
        <div className="mx-auto w-full max-w-lg">
          <Button
            onClick={() => {
              setSisaKirim(sisaUntuk(emailBersih))
              setLangkah('email')
            }}
          >
            Masuk dengan email
          </Button>
        </div>
      </div>
    </main>
  )
}
