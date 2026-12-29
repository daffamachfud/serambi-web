import { FaseBulan } from './FaseBulan'

export function LingkarHari({
  tanggal,
  skor,
  udzur = false,
  ukuran = 36,
}: {
  tanggal: number
  skor: number | null
  udzur?: boolean
  ukuran?: number
}) {
  const tengah = ukuran / 2
  const r = tengah - 2
  const keliling = 2 * Math.PI * r
  return (
    <svg
      aria-hidden
      width={ukuran}
      height={ukuran}
      viewBox={`0 0 ${ukuran} ${ukuran}`}
      className="block max-w-full"
    >
      {udzur && skor === null ? (
        <circle
          cx={tengah}
          cy={tengah}
          r={r}
          fill="none"
          stroke="var(--ter)"
          strokeWidth="1.6"
          strokeDasharray="1.5 3.2"
        />
      ) : (
        <>
          <circle
            cx={tengah}
            cy={tengah}
            r={r}
            fill="none"
            stroke="var(--lintas)"
            strokeWidth={skor ? 2.6 : 1.4}
          />
          {skor ? (
            <circle
              cx={tengah}
              cy={tengah}
              r={r}
              fill="none"
              stroke="var(--lingkar)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeDasharray={`${keliling * Math.min(1, skor)} ${keliling * 2}`}
              transform={`rotate(-90 ${tengah} ${tengah})`}
            />
          ) : null}
        </>
      )}
      <g transform={`translate(${tengah} ${tengah})`}>
        <FaseBulan tanggal={tanggal} r={tengah - 7} />
      </g>
    </svg>
  )
}
