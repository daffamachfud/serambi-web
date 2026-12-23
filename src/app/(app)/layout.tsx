import { Suspense, type ReactNode } from 'react'
import { TabBar } from '@/components/ui/TabBar'
import { kunciTab, tabAplikasi } from '@/lib/domain/tab'

const tab = kunciTab({ mengisi: true, host: false }).map(
  (kunci) => tabAplikasi[kunci],
)

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-bg">
      <div className="flex-1">
        <Suspense fallback={null}>{children}</Suspense>
      </div>
      <TabBar tab={tab} />
    </div>
  )
}
