'use client'

import { useState, useTransition } from 'react'
import { Bell } from '@phosphor-icons/react/dist/ssr'
import { Group } from '@/components/ui/Group'
import { Row } from '@/components/ui/Row'
import { Switch } from '@/components/ui/Switch'
import {
  aturPengingatEmail,
  ujiPengingatEmail,
} from '@/server/actions/pengingat'

export function PengingatEmail({
  tersedia,
  aktifAwal,
  lokal,
  emailSiap,
}: {
  tersedia: boolean
  aktifAwal: boolean
  lokal: boolean
  emailSiap: boolean
}) {
  const [aktif, setAktif] = useState(aktifAwal)
  const [pesan, setPesan] = useState('')
  const [galat, setGalat] = useState(false)
  const [pratinjau, setPratinjau] = useState<{
    judul: string
    teks: string
  } | null>(null)
  const [memuat, mulai] = useTransition()

  if (!tersedia) {
    return (
      <Group className="mx-4" judul="Pengingat">
        <Row
          judul="Pengingat email"
          subjudul="Pengingat email belum tersedia"
          kiri={<Bell size={24} className="text-sek" aria-hidden />}
        />
      </Group>
    )
  }

  return (
    <Group
      className="mx-4"
      judul="Pengingat"
      catatan="Email dikirim sesuai jam pengingat halaqah kalau kamu belum mengisi amalan hari itu. Saat udzur, email tidak dikirim."
    >
      <Row
        judul="Pengingat email"
        subjudul={aktif ? 'Aktif' : 'Mati'}
        kiri={<Bell size={24} className="text-sek" aria-hidden />}
        kanan={
          <Switch
            label="Pengingat email"
            aktif={aktif}
            disabled={memuat}
            onChange={(baru) => {
              setPesan('')
              mulai(async () => {
                try {
                  const hasil = await aturPengingatEmail(baru)
                  if (hasil.ok) setAktif(baru)
                  setGalat(!hasil.ok)
                  setPesan(hasil.pesan)
                } catch {
                  setGalat(true)
                  setPesan('Pengaturan pengingat belum tersimpan. Coba lagi.')
                }
              })
            }}
          />
        }
      />
      {lokal || emailSiap ? (
        <Row
          judul={lokal ? 'Lihat contoh email' : 'Kirim email uji ke saya'}
          sorot
          onClick={() => {
            if (memuat) return
            setPesan('')
            setPratinjau(null)
            mulai(async () => {
              try {
                const hasil = await ujiPengingatEmail()
                setGalat(!hasil.ok)
                setPesan(hasil.pesan)
                if (hasil.ok && hasil.pratinjau) {
                  setPratinjau(hasil.pratinjau)
                }
              } catch {
                setGalat(true)
                setPesan('Email uji belum terkirim. Coba lagi nanti.')
              }
            })
          }}
        />
      ) : (
        <Row
          judul="Email uji"
          subjudul="Pengiriman email pengingat belum diatur"
        />
      )}
      {memuat || pesan ? (
        <div
          role={galat ? 'alert' : 'status'}
          className={`fn border-t border-garis px-4 py-3 ${galat ? 'text-merah' : 'text-sek'}`}
        >
          {memuat ? 'Memproses' : pesan}
        </div>
      ) : null}
      {pratinjau ? (
        <div className="border-t border-garis px-4 py-3">
          <p className="hl break-words">{pratinjau.judul}</p>
          <p className="fn mt-2 whitespace-pre-wrap break-words text-sek">
            {pratinjau.teks}
          </p>
        </div>
      ) : null}
    </Group>
  )
}
