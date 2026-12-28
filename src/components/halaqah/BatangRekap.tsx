import { persen } from '@/lib/domain/rekap'
import {
  angkaNyata,
  teksRekapAmalan,
  type RekapAmalan,
} from '@/lib/domain/raport'

export function BatangRekap({ r }: { r: RekapAmalan }) {
  const angka = angkaNyata(r)
  const bagian = [
    { kunci: 'penuh', n: r.penuh, warna: 'var(--jadi)' },
    { kunci: 'sebagian', n: r.sebagian, warna: 'var(--plus)' },
    { kunci: 'tidak', n: r.tidak, warna: 'var(--cincin)' },
  ]
  return (
    <div className="flex flex-col gap-1.5 border-b border-garis px-4 py-3 last:border-b-0">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="bd min-w-0 break-words">{r.amalan.nama}</h3>
        <span className="hl shrink-0 tabular-nums">{persen(r.rata)}</span>
      </div>
      <div
        aria-hidden
        className="flex h-2.5 overflow-hidden rounded-full bg-isi2"
      >
        {bagian.map((b) => (
          <span
            key={b.kunci}
            style={{ width: `${(b.n / r.hari) * 100}%`, background: b.warna }}
          />
        ))}
      </div>
      <p className="fn flex flex-wrap justify-between gap-x-3 text-sek">
        <span>{teksRekapAmalan(r)}</span>
        {r.plus > 0 ? (
          <span className="font-semibold text-tint">Plus {r.plus} hari</span>
        ) : null}
      </p>
      {angka ? <p className="fn text-sek">{angka}</p> : null}
    </div>
  )
}
