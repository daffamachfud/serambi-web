'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  ChartBar,
  DoorOpen,
  SunHorizon,
  UsersThree,
} from '@phosphor-icons/react'
import { cn } from '@/lib/utils/cn'

export type TabItem = {
  href: string
  label: string
  ikon: 'hari' | 'raport' | 'pantau' | 'halaqah'
}

const ikonUntuk = {
  hari: SunHorizon,
  raport: ChartBar,
  pantau: UsersThree,
  halaqah: DoorOpen,
}

type Props = {
  tab: TabItem[]
}

export function TabBar({ tab }: Props) {
  const path = usePathname()

  return (
    <nav
      aria-label="Menu utama"
      className="sticky bottom-0 z-20 border-t border-garis bg-bar pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="mx-auto flex h-[var(--tinggi-tab)] max-w-lg items-stretch">
        {tab.map((item) => {
          const aktif = path === item.href || path.startsWith(`${item.href}/`)
          const Ikon = ikonUntuk[item.ikon]
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                className={cn(
                  'flex h-full flex-col items-center justify-center gap-0.5',
                  aktif ? 'text-tint' : 'text-ter',
                )}
              >
                <Ikon size={24} weight={aktif ? 'fill' : 'regular'} />
                <span className={cn('c1', aktif && 'font-semibold')}>
                  {item.label}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
