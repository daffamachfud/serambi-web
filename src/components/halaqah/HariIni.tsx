'use client'

import { useEffect, useSyncExternalStore, type ComponentProps } from 'react'
import { simpanHalamanOffline } from '@/components/offline/PendaftarSw'
import { pilihHari, tautanHariIni } from '@/lib/domain/hari-ini'
import { hariAmalan } from '@/lib/domain/maghrib'
import { LayarHariIni } from './LayarHariIni'

type Props = Omit<ComponentProps<typeof LayarHariIni>, 'sejakSimpanan'>

const tanpaLangganan = () => () => undefined
let waktuBuka = 0

// Service worker memberi atribut data-offline pada halaman dari simpanan.
function bacaWaktuBuka(): number {
  if (!document.documentElement.dataset.offline) return 0
  waktuBuka ||= Date.now()
  return waktuBuka
}

export function HariIni(props: Props) {
  const { waktuAwal, dataAwal } = props
  const { halaqah } = dataAwal
  const buka = useSyncExternalStore(tanpaLangganan, bacaWaktuBuka, () => 0)
  const dariSimpanan = buka > waktuAwal

  useEffect(() => {
    if (!dariSimpanan) simpanHalamanOffline(tautanHariIni(halaqah.id))
  }, [dariSimpanan, halaqah.id])

  let pakai = props
  if (dariSimpanan) {
    // Hari bisa sudah berganti sejak halaman disimpan.
    const jam = hariAmalan(new Date(buka), halaqah)
    const hariIni = jam > props.hariIni ? jam : props.hariIni
    const diminta = new URLSearchParams(window.location.search).get('hari')
    pakai = {
      ...props,
      hariIni,
      hari: pilihHari(diminta, hariIni),
      waktuAwal: buka,
      rewind: null,
    }
  }

  return (
    <LayarHariIni
      key={`${halaqah.id}:${pakai.hari}:${pakai.hariIni}:${dariSimpanan}`}
      {...pakai}
      sejakSimpanan={dariSimpanan ? waktuAwal : null}
    />
  )
}
