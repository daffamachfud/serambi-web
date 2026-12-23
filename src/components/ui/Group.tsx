import type { ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'

type Props = {
  judul?: string
  catatan?: string
  children: ReactNode
  className?: string
}

export function Group({ judul, catatan, children, className }: Props) {
  return (
    <section className={cn('flex flex-col gap-2', className)}>
      {judul ? <h2 className="fn px-4 text-sek">{judul}</h2> : null}
      <div className="squircle overflow-hidden bg-kartu">{children}</div>
      {catatan ? <p className="fn px-4 text-sek">{catatan}</p> : null}
    </section>
  )
}
