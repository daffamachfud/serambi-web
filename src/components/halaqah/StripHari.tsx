import Link from 'next/link'
import {
  bisaDiisi,
  HARI_PENDEK,
  indeksHari,
  labelPendekHijriah,
  ringkasHari,
  tautanHariIni,
  type DataHariIni,
} from '@/lib/domain/hari-ini'
import { hijriah } from '@/lib/domain/hijriah'
import { tambahHari } from '@/lib/domain/waktu'
import { cn } from '@/lib/utils/cn'
import { LingkarHari } from './LingkarHari'

export function StripHari({
  data,
  hari,
  hariIni,
  onPindah,
  onPilih,
}: {
  data: DataHariIni
  hari: string
  hariIni: string
  onPindah?: (e: React.MouseEvent<HTMLAnchorElement>) => void
  onPilih?: (hari: string) => void
}) {
  const daftar = Array.from({ length: 7 }, (_, i) => tambahHari(hariIni, i - 6))
  return (
    <nav
      aria-label="Pilih hari"
      className="mx-3 mt-3.5 grid grid-cols-7 gap-0.5"
    >
      {daftar.map((d) => {
        const r = ringkasHari(data, d)
        const h = hijriah(d, data.halaqah)
        const terbuka = bisaDiisi(d, hariIni, data.halaqah.bolehMundur)
        const aktif = d === hari
        const keadaan =
          r.skor === null
            ? r.udzur
              ? 'tidak dihitung'
              : 'tidak ada amalan'
            : `${r.terpenuhi} dari ${r.items.length} amalan terpenuhi`
        return (
          <Link
            key={d}
            href={tautanHariIni(data.halaqah.id, d, hariIni)}
            scroll={false}
            onClick={(event) => {
              onPindah?.(event)
              if (event.defaultPrevented || !onPilih) return
              event.preventDefault()
              onPilih(d)
            }}
            aria-current={aktif ? 'date' : undefined}
            aria-label={`${labelPendekHijriah(d, data.halaqah.geserBulan)}${d === hariIni ? ', hari ini' : ''}, ${keadaan}${terbuka ? '' : ', terkunci'}`}
            className={cn(
              'flex min-h-[var(--sentuh)] min-w-0 flex-col items-center gap-1 rounded-xl pt-2 pb-1.5',
              aktif && 'bg-kartu',
            )}
          >
            <span
              className={cn(
                'c1 max-w-full text-center leading-4',
                aktif ? 'font-bold text-teks' : 'text-sek',
              )}
            >
              {d === hariIni ? 'Hari ini' : HARI_PENDEK[indeksHari(d)]}
            </span>
            <LingkarHari tanggal={h.tanggal} skor={r.skor} udzur={r.udzur} />
            <span
              className={cn(
                'hl tabular-nums',
                terbuka ? 'font-extrabold text-teks' : 'font-normal text-sek',
              )}
            >
              {h.tanggal}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
