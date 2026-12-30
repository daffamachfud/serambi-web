import { Suspense, type ReactNode } from 'react'
import { KirimAntrean } from '@/components/offline/KirimAntrean'
import { TabBar } from '@/components/ui/TabBar'
import { bacaSesi } from '@/lib/auth/sesi'
import { bacaHalaqahSaya } from '@/lib/db/halaqah'
import { peranDariHalaqah } from '@/lib/domain/halaqah'
import { jumlahPermintaanMasuk } from '@/lib/domain/kabar'
import { kunciTab, tabAplikasi, type PeranTab } from '@/lib/domain/tab'

function Menu({ peran, permintaan }: { peran: PeranTab; permintaan: number }) {
  return (
    <TabBar
      tab={kunciTab(peran).map((kunci) => ({
        ...tabAplikasi[kunci],
        lencana:
          permintaan > 0 && (kunci === 'halaqah' || kunci === 'pantau')
            ? permintaan
            : undefined,
      }))}
    />
  )
}

const bawaan: PeranTab = { mengisi: true, host: false }

async function MenuPeran() {
  let peran = bawaan
  let permintaan = 0
  try {
    if (await bacaSesi()) {
      const daftar = await bacaHalaqahSaya()
      peran = peranDariHalaqah(daftar)
      permintaan = jumlahPermintaanMasuk(daftar)
    }
  } catch {
    peran = bawaan
    permintaan = 0
  }
  return <Menu peran={peran} permintaan={permintaan} />
}

async function Pengirim() {
  const sesi = await bacaSesi().catch(() => null)
  return sesi?.id ? <KirimAntrean pengguna={sesi.id} /> : null
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bingkai-aplikasi mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-bg">
      <div className="flex-1">
        <Suspense fallback={null}>{children}</Suspense>
      </div>
      <Suspense fallback={null}>
        <Pengirim />
      </Suspense>
      <Suspense
        fallback={
          <div
            aria-hidden
            className="sticky bottom-0 z-20 border-t border-garis bg-bar pb-[env(safe-area-inset-bottom)]"
          >
            <div className="h-[var(--tinggi-tab)]" />
          </div>
        }
      >
        <MenuPeran />
      </Suspense>
    </div>
  )
}
