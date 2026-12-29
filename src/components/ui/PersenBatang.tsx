import { persen } from '@/lib/domain/rekap'

export function PersenBatang({ nilai }: { nilai: number }) {
  return (
    <span className="flex w-14 shrink-0 flex-col items-end gap-1.5">
      <span className="bd tabular-nums">{persen(nilai)}</span>
      <span
        aria-hidden
        className="h-1 w-full overflow-hidden rounded-full bg-isi2"
      >
        <span
          className="block h-full rounded-full bg-jadi"
          style={{ width: persen(nilai) }}
        />
      </span>
    </span>
  )
}
