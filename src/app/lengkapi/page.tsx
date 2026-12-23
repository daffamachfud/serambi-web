import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { io } from 'next/cache'
import { bacaSesi } from '@/lib/auth/sesi'
import { bacaProfil } from '@/lib/auth/profil'
import { profilLengkap } from '@/lib/domain/profil'
import { LengkapiLayar } from './LengkapiLayar'

async function LayarLengkapi() {
  await io()
  const sesi = await bacaSesi()
  if (!sesi) redirect('/masuk')

  const profil = await bacaProfil()
  if (profilLengkap(profil)) redirect('/hari-ini')

  return <LengkapiLayar namaAwal={profil?.namaAwal || profil?.nama || ''} />
}

export default function LengkapiPage() {
  return (
    <Suspense>
      <LayarLengkapi />
    </Suspense>
  )
}
