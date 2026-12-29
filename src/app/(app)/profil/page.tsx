import { Suspense } from 'react'
import { Plus, SquaresFour } from '@phosphor-icons/react/dist/ssr'
import { BarisPasang } from '@/components/offline/PasangAplikasi'
import { Avatar } from '@/components/ui/Avatar'
import { Group } from '@/components/ui/Group'
import { NavBar } from '@/components/ui/NavBar'
import { Row } from '@/components/ui/Row'
import { bacaProfil } from '@/lib/auth/profil'
import { bacaSesi } from '@/lib/auth/sesi'
import { labelJenis, tampilWa } from '@/lib/domain/profil'
import { keluar } from '@/server/actions/masuk'
import { bacaPreferensiPengingat } from '@/lib/db/pengingat'
import { pakaiAuthLokal } from '@/lib/auth/mode'
import { emailPengingatSiap } from '@/lib/email/pengingat'
import { ModeGelap } from './ModeGelap'
import { PengingatEmail } from './PengingatEmail'

async function BagianPengingat() {
  const sesi = await bacaSesi()
  if (!sesi) return null
  const p = await bacaPreferensiPengingat().catch(() => null)
  if (!p) {
    return (
      <Group className="mx-4" judul="Pengingat">
        <Row
          judul="Pengingat email"
          subjudul="Pengaturan pengingat belum bisa dimuat. Muat ulang halaman untuk mencoba lagi."
        />
      </Group>
    )
  }
  return (
    <PengingatEmail
      tersedia={p.tersedia}
      aktifAwal={p.aktif}
      lokal={pakaiAuthLokal()}
      emailSiap={emailPengingatSiap()}
    />
  )
}

async function IsiProfil() {
  const [sesi, profil] = await Promise.all([bacaSesi(), bacaProfil()])
  const nama = profil?.nama || 'Profil'
  const wa = tampilWa(profil?.noWa ?? null)
  const jenis = profil?.jenis ? labelJenis(profil.jenis) : 'Jenis belum dipilih'

  return (
    <div className="flex flex-col gap-5 px-0 pb-6 pt-2">
      <Group className="mx-4">
        <div className="flex min-h-[72px] items-center gap-3 px-4 py-3">
          <Avatar nama={nama} ukuran={48} />
          <div className="min-w-0">
            <p className="hl truncate text-teks">{nama}</p>
            <p className="sh text-sek">
              {jenis}
              {wa ? `, ${wa}` : ''}
            </p>
          </div>
        </div>
      </Group>
      <Group className="mx-4">
        <Row judul="Email" nilai={sesi?.email ?? ''} />
        <Row
          judul="Jenis akun"
          nilai={profil?.jenis ? labelJenis(profil.jenis) : 'Belum dipilih'}
        />
        <Row judul="WhatsApp" nilai={wa || 'Belum diisi'} />
      </Group>
      <BagianPengingat />
      <BarisPasang />
      <Group
        className="mx-4"
        catatan="Halaqah baru langsung aktif kalau tampil tertutup atau tersembunyi. Kamu otomatis jadi host-nya."
      >
        <Row
          href="/halaqah?baru=1"
          judul="Buka halaqah baru"
          sorot
          kiri={<Plus size={24} className="text-tint" aria-hidden />}
        />
      </Group>
      <Group className="mx-4">
        <ModeGelap />
      </Group>
      <Group
        className="mx-4"
        catatan="Fitur Serambi lainnya menyusul setelah Ramadhan."
      >
        <Row
          judul="Kelas, kajian, dan karya"
          kiri={<SquaresFour size={24} className="text-sek" aria-hidden />}
        />
      </Group>
      <form action={keluar} className="px-4">
        <button
          type="submit"
          className="inline-flex min-h-[var(--tinggi-tombol)] w-full items-center justify-center rounded-[var(--radius-tombol)] bg-kartu px-4 hl text-merah"
        >
          Keluar
        </button>
      </form>
    </div>
  )
}

export default function ProfilPage() {
  return (
    <>
      <NavBar judul="Profil" />
      <Suspense
        fallback={<p className="co px-4 pt-3 text-sek">Memuat profil kamu.</p>}
      >
        <IsiProfil />
      </Suspense>
    </>
  )
}
