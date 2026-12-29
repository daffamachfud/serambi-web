import { segmenBusur } from '@/lib/domain/busur'
import { FaseBulan } from './FaseBulan'

export function BusurKelengkapan({
  nilai,
  tanggal,
}: {
  nilai: number[]
  tanggal: number
}) {
  return (
    <svg aria-hidden viewBox="0 0 358 168" className="block h-auto w-full">
      {segmenBusur(nilai).map((s, i) => (
        <g key={i}>
          <path
            d={s.d}
            fill="none"
            strokeWidth="12"
            stroke="var(--jalur-busur)"
          />
          {s.nilai > 0 ? (
            <path
              d={s.d}
              fill="none"
              strokeWidth="12"
              stroke="var(--busur)"
              pathLength={1}
              strokeDasharray={`${s.nilai} 2`}
            />
          ) : null}
        </g>
      ))}
      <g transform="translate(179 72)">
        <FaseBulan
          tanggal={tanggal}
          r={26}
          terang="var(--bulan-terang)"
          gelap="var(--bulan-gelap)"
        />
      </g>
    </svg>
  )
}
