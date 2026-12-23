import type { ReactNode } from 'react'
import { TabBar } from '@/components/ui/TabBar'

const tab = [
  { href: '/hari-ini', label: 'Hari ini', ikon: 'hari' as const },
  { href: '/raport', label: 'Raport', ikon: 'raport' as const },
  { href: '/pantau', label: 'Pantau', ikon: 'pantau' as const },
  { href: '/halaqah', label: 'Halaqah', ikon: 'halaqah' as const },
]

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-bg">
      <div className="flex-1">{children}</div>
      <TabBar tab={tab} />
    </div>
  )
}
