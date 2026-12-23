import { cn } from '@/lib/utils/cn'

type Props = {
  nama: string
  ukuran?: number
  className?: string
}

export function Avatar({ nama, ukuran = 36, className }: Props) {
  const inisial = nama
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((bagian) => bagian[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex items-center justify-center rounded-full font-semibold',
        className ?? 'bg-isi text-teks',
      )}
      style={{ width: ukuran, height: ukuran, fontSize: ukuran * 0.36 }}
    >
      {inisial}
    </span>
  )
}
