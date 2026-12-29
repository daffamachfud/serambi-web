import Link from 'next/link'
import { Avatar } from './Avatar'

type Props = {
  nama: string
}

export function TombolProfil({ nama }: Props) {
  return (
    <Link
      href="/profil"
      aria-label="Profil"
      className="inline-flex min-h-[var(--sentuh)] min-w-[var(--sentuh)] items-center justify-center"
    >
      <Avatar nama={nama} ukuran={32} />
    </Link>
  )
}
