import { Suspense } from 'react'
import { CariHalaqah } from '@/components/halaqah/CariHalaqah'
import {
  GalatLayar,
  KepalaHalaqah,
  MemuatHalaqah,
} from '@/components/halaqah/TampilanHalaqah'
import { wajibProfil } from '@/lib/auth/wajib-profil'
import { cariHalaqah, GalatHalaqah } from '@/lib/db/halaqah'

async function IsiCari() {
  await wajibProfil()
  let daftar
  try {
    daftar = await cariHalaqah()
  } catch (error) {
    if (error instanceof GalatHalaqah) {
      return <GalatLayar pesan={error.message} />
    }
    throw error
  }
  return <CariHalaqah awal={daftar} />
}

export default function CariPage() {
  return (
    <>
      <KepalaHalaqah
        judul="Cari halaqah"
        kembali={{ href: '/halaqah', label: 'Halaqah' }}
      />
      <Suspense fallback={<MemuatHalaqah />}>
        <IsiCari />
      </Suspense>
    </>
  )
}
