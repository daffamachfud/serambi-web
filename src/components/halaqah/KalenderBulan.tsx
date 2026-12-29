import Link from 'next/link'
import {
  HARI_PENDEK,
  indeksHari,
  labelPendekHijriah,
  tautanHariIni,
} from '@/lib/domain/hari-ini'
import { hijriah, type GeserBulan } from '@/lib/domain/hijriah'
import { persen } from '@/lib/domain/rekap'
import type { HariRaport } from '@/lib/domain/raport'
import { cn } from '@/lib/utils/cn'
import { LingkarHari } from './LingkarHari'

const SENIN_DULU = [1, 2, 3, 4, 5, 6, 0]

function keterangan(h: HariRaport) {
  if (h.belumIkut) return 'sebelum bergabung'
  if (h.skor === null) return 'tidak dihitung'
  return h.terisi ? persen(h.skor) : 'belum diisi'
}

export function KalenderBulan({
  halaqahId,
  hari,
  hariIni,
  geserBulan,
}: {
  halaqahId: string
  hari: HariRaport[]
  hariIni: string
  geserBulan: GeserBulan
}) {
  const kosong = hari[0] ? (indeksHari(hari[0].hari) + 6) % 7 : 0
  return (
    <section className="flex flex-col gap-2">
      <div className="squircle bg-kartu px-2 py-3">
        <div className="grid grid-cols-7 gap-x-0.5 gap-y-1">
          {SENIN_DULU.map((i) => (
            <span key={i} aria-hidden className="c1 pb-1 text-center text-sek">
              {HARI_PENDEK[i]}
            </span>
          ))}
          {Array.from({ length: kosong }, (_, i) => (
            <span key={`kosong-${i}`} aria-hidden />
          ))}
          {hari.map((h) => {
            const { tanggal } = hijriah(h.hari, { geserBulan })
            const kini = h.hari === hariIni
            const redup = h.mendatang || h.belumIkut
            const isi = (
              <>
                {redup ? (
                  <svg
                    aria-hidden
                    width="34"
                    height="34"
                    className="max-w-full"
                  >
                    <circle
                      cx="17"
                      cy="17"
                      r="15"
                      fill="none"
                      stroke="var(--lintas)"
                      strokeWidth="1.4"
                    />
                  </svg>
                ) : (
                  <LingkarHari
                    tanggal={tanggal}
                    skor={h.skor}
                    udzur={h.udzur}
                    ukuran={34}
                  />
                )}
                <span
                  className={cn(
                    'c1 tabular-nums',
                    kini && 'font-extrabold',
                    redup && 'text-ter',
                  )}
                >
                  {tanggal}
                </span>
              </>
            )
            const kelas = cn(
              'flex min-h-[var(--sentuh)] flex-col items-center gap-0.5 rounded-[10px] py-1',
              kini && 'bg-isi',
            )
            return redup ? (
              <span key={h.hari} className={kelas}>
                {isi}
              </span>
            ) : (
              <Link
                key={h.hari}
                href={tautanHariIni(halaqahId, h.hari, hariIni)}
                prefetch={false}
                aria-label={`${labelPendekHijriah(h.hari, geserBulan)}${
                  kini ? ', hari ini' : ''
                }, ${keterangan(h)}`}
                className={kelas}
              >
                {isi}
              </Link>
            )
          })}
        </div>
      </div>
      <p className="fn px-4 text-sek">
        Bentuk bulan mengikuti tanggalnya. Makin penuh lingkarnya, makin
        lengkap.
      </p>
    </section>
  )
}
