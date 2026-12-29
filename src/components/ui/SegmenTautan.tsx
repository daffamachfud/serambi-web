import Link from 'next/link'
import { cn } from '@/lib/utils/cn'

// Bentuknya sama dengan Segmented, tetapi pilihannya disimpan di alamat halaman.
export function SegmenTautan({
  label,
  opsi,
}: {
  label: string
  opsi: { href: string; label: string; aktif: boolean }[]
}) {
  return (
    <nav
      aria-label={label}
      className="flex rounded-[var(--radius-segmen)] bg-isi p-[2px]"
    >
      {opsi.map((o) => (
        <Link
          key={o.label}
          href={o.href}
          scroll={false}
          aria-current={o.aktif ? 'page' : undefined}
          className={cn(
            'sh flex min-h-[32px] flex-1 items-center justify-center rounded-[7px] px-2',
            o.aktif ? 'hl bg-seg text-teks' : 'text-sek',
          )}
        >
          {o.label}
        </Link>
      ))}
    </nav>
  )
}
