import { redirect } from 'next/navigation'
import { bacaProfil } from '@/lib/auth/profil'
import { bacaSesi } from '@/lib/auth/sesi'
import { profilLengkap } from '@/lib/domain/profil'

export async function wajibProfil() {
  const sesi = await bacaSesi()
  if (!sesi) redirect('/masuk')
  const profil = await bacaProfil()
  if (!profilLengkap(profil)) redirect('/lengkapi')
  return profil
}
