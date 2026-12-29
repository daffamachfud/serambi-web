import { Suspense } from 'react'
import { io } from 'next/cache'
import { pakaiAuthLokal } from '@/lib/auth/mode'
import { MasukLayar } from './MasukLayar'

async function LayarMasuk() {
  await io()
  return <MasukLayar lokal={pakaiAuthLokal()} />
}

export default function MasukPage() {
  return (
    <Suspense>
      <LayarMasuk />
    </Suspense>
  )
}
