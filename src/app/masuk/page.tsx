import { Suspense } from 'react'
import { io } from 'next/cache'
import { pakaiAuthLokal } from '@/lib/auth/mode'
import { suasanaMasuk } from '@/lib/domain/suasana-masuk'
import { MasukLayar } from './MasukLayar'

async function LayarMasuk() {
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

export default function MasukPage() {
  return (
    <Suspense>
      <LayarMasuk />
    </Suspense>
  )
}
