'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  ChartBar,
  DoorOpen,
  SunHorizon,
  UsersThree,
} from '@phosphor-icons/react'
import { labelLencana } from '@/lib/domain/kabar'
import { cn } from '@/lib/utils/cn'

export type TabItem = {
  href: string
  label: string
  ikon: 'hari' | 'raport' | 'pantau' | 'halaqah'
  lencana?: number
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
          const lencana = item.lencana && item.lencana > 0 ? item.lencana : 0
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-label={
                  lencana > 0
                    ? `${item.label}, ${lencana} permintaan menunggu`
                    : item.label
                }
                className={cn(
                  'flex h-full flex-col items-center justify-center gap-0.5',
                  aktif ? 'text-tint' : 'text-ter',
                )}
              >
                <span className="relative">
                  <Ikon size={24} weight={aktif ? 'fill' : 'regular'} />
                  {lencana > 0 ? (
                    <span
                      aria-hidden
                      className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-merah px-1 text-[10px] font-semibold leading-none text-white"
                    >
                      {labelLencana(lencana)}
                    </span>
                  ) : null}
                </span>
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
