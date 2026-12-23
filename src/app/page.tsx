import { Suspense } from 'react'
import { io } from 'next/cache'
import { pakaiAuthLokal } from '@/lib/auth/mode'
import { MasukLayar } from './masuk/MasukLayar'

async function LayarAwal() {
  await io()
  return <MasukLayar lokal={pakaiAuthLokal()} />
}

export default function Home() {
  return (
    <Suspense>
      <LayarAwal />
    </Suspense>
  )
}
