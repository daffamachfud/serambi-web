import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { TerimaUndangan } from '@/components/halaqah/AksiHalaqah'
import {
  GalatLayar,
  MemuatHalaqah,
  PapanHalaqah,
} from '@/components/halaqah/TampilanHalaqah'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Group } from '@/components/ui/Group'
import { Row } from '@/components/ui/Row'
import { bacaProfil } from '@/lib/auth/profil'
import { bacaSesi } from '@/lib/auth/sesi'
import { bacaUndangan, GalatHalaqah } from '@/lib/db/halaqah'
import { tujuanUndangan } from '@/lib/domain/halaqah'
import { profilLengkap } from '@/lib/domain/profil'
import { masukLewatUndangan } from '@/server/actions/halaqah'

export const metadata: Metadata = {
  title: 'Undangan halaqah',
  referrer: 'no-referrer',
  robots: { index: false, follow: false },
}

async function IsiUndangan({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const sesi = await bacaSesi()
  const profil = sesi ? await bacaProfil() : null

  let undangan = null
  try {
    if (tujuanUndangan(`/u/${token}`)) {
      undangan = await bacaUndangan(token)
    }
  } catch (error) {
    if (error instanceof GalatHalaqah) {
      return <GalatLayar pesan={error.message} />
    }
    throw error
  }

  if (!undangan) {
    return (
      <div className="pt-10">
        <EmptyState
          judul="Undangan tidak berlaku"
          kalimat="Minta tautan baru kepada host halaqah kamu."
        />
        <div className="px-4 text-center">
          <Link href={sesi ? '/halaqah' : '/masuk'} className="hl text-tint">
            {sesi ? 'Kembali ke Halaqah' : 'Masuk ke Serambi'}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <PapanHalaqah
        nama={undangan.nama}
        palet={undangan.palet}
        tampil={undangan.tampil}
        lokasi={undangan.lokasi}
        judul={`Kamu diundang ke ${undangan.nama}`}
        subjudul={`Lewat tautan dari ${undangan.pengundang}`}
      />
      <div className="flex flex-col gap-5 px-4 pt-5 pb-6">
        <Group catatan="Lewat tautan, kamu langsung bergabung setelah menerima undangan.">
          <Row
            judul="Peran"
            nilai={undangan.peran === 'host' ? 'Host' : 'Anggota'}
          />
          <Row judul="Host" nilai={undangan.pengundang} />
          <Row
            judul="Pertemuan"
            nilai={undangan.jadwal || 'Belum ditentukan'}
          />
        </Group>
        {sesi && profilLengkap(profil) ? (
          <TerimaUndangan
            token={token}
            sudahAnggota={undangan.sudahAnggota}
            halaqahId={undangan.halaqahId}
            peran={undangan.peran}
          />
        ) : (
          <form action={masukLewatUndangan} className="flex flex-col gap-3">
            <input type="hidden" name="token" value={token} />
            <Button type="submit">
              {sesi ? 'Lengkapi profil' : 'Masuk untuk bergabung'}
            </Button>
            <Link
              href="/"
              className="inline-flex min-h-[var(--tinggi-tombol)] w-full items-center justify-center px-4 hl text-tint"
            >
              Nanti saja
            </Link>
          </form>
        )}
      </div>
    </>
  )
}

export default function UndanganPage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-lg bg-bg">
      <Suspense fallback={<MemuatHalaqah />}>
        <IsiUndangan params={params} />
      </Suspense>
    </main>
  )
}
