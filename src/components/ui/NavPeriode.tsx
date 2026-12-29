import type { ReactNode } from 'react'
import Link from 'next/link'
import { CaretLeft, CaretRight } from '@phosphor-icons/react/dist/ssr'

const kelas =
  'inline-flex min-h-[var(--sentuh)] min-w-[var(--sentuh)] items-center justify-center'

function Panah({
  href,
  label,
  children,
}: {
  href: string | null
  label: string
  children: ReactNode
}) {
  return href ? (
    <Link href={href} scroll={false} aria-label={label} className={kelas}>
      {children}
    </Link>
  ) : (
    <span aria-hidden className={`${kelas} opacity-30`}>
      {children}
    </span>
  )
}

export function NavPeriode({
  judul,
  satuan,
  sebelum,
  sesudah,
}: {
  judul: string
  satuan: string
  sebelum: string | null
  sesudah: string | null
}) {
  return (
    <div className="-my-2 flex items-center justify-between text-teks">
      <Panah href={sebelum} label={`${satuan} sebelumnya`}>
        <CaretLeft size={20} weight="bold" aria-hidden />
      </Panah>
      <h2 className="hl text-center">{judul}</h2>
      <Panah href={sesudah} label={`${satuan} berikutnya`}>
        <CaretRight size={20} weight="bold" aria-hidden />
      </Panah>
    </div>
  )
}
