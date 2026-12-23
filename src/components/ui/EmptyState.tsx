'use client'

import type { ReactNode } from 'react'
import { Button } from './Button'

type Props = {
  ikon?: ReactNode
  judul: string
  kalimat: string
  aksi?: string
  onAksi?: () => void
}

export function EmptyState({ ikon, judul, kalimat, aksi, onAksi }: Props) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
      {ikon ? <div className="text-ter">{ikon}</div> : null}
      <h2 className="t3">{judul}</h2>
      <p className="co text-sek">{kalimat}</p>
      {aksi && onAksi ? (
        <div className="mt-2 w-full max-w-xs">
          <Button onClick={onAksi}>{aksi}</Button>
        </div>
      ) : null}
    </div>
  )
}
