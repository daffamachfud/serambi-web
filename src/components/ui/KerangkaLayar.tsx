import { EmptyState } from './EmptyState'
import { NavBar } from './NavBar'

type Props = {
  judul: string
  kalimat: string
}

export function KerangkaLayar({ judul, kalimat }: Props) {
  return (
    <>
      <NavBar judul={judul} />
      <EmptyState judul={judul} kalimat={kalimat} />
    </>
  )
}
