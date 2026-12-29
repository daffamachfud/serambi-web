import { Suspense } from 'react'
import { io } from 'next/cache'
import { pakaiAuthLokal } from '@/lib/auth/mode'
import { suasanaMasuk } from '@/lib/domain/suasana-masuk'
import { MasukLayar } from './masuk/MasukLayar'

async function LayarAwal() {
  await io()
  const suasana = suasanaMasuk(new Date())
  return (
    <MasukLayar
      lokal={pakaiAuthLokal()}
      langit={suasana.langit}
      tanggal={suasana.tanggal}
      labelHijriah={suasana.label}
    />
  )
}

export default function Home() {
  return (
    <Suspense>
      <LayarAwal />
    </Suspense>
  )
}
