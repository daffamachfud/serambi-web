import Link from 'next/link'
import { TombolProfil } from '@/components/ui/TombolProfil'
import {
  indeksHari,
  NAMA_HARI,
  tanggalMasehi,
  tautanHariIni,
  type DataHariIni,
  type SuasanaLangit,
} from '@/lib/domain/hari-ini'
import { hijriah, labelHijriah } from '@/lib/domain/hijriah'
import { BusurKelengkapan } from './BusurKelengkapan'

export function LangitHeader({
  data,
  hari,
  namaProfil,
  langit,
  malam,
  maghrib,
  nilai,
  terpenuhi,
}: {
  data: Pick<DataHariIni, 'halaqah' | 'pilihanHalaqah'>
  hari: string
  namaProfil: string
  langit: SuasanaLangit
  malam: boolean
  maghrib: string
  nilai: number[]
  terpenuhi: number
}) {
  const h = hijriah(hari, data.halaqah)
  const ramadhan = h.bulan === 9
  return (
    <section
      data-langit={langit}
      className="pt-[env(safe-area-inset-top)]"
      style={{
        background: 'var(--langit)',
        color: 'var(--langit-teks)',
      }}
    >
      <header className="grid h-[var(--tinggi-nav)] grid-cols-[1fr_auto_1fr] items-center px-2">
        <span />
        <h1 className="hl text-center">Hari ini</h1>
        <div className="flex justify-end">
          <TombolProfil nama={namaProfil} />
        </div>
      </header>

      {data.pilihanHalaqah.length > 1 ? (
        <nav
          aria-label="Pilih halaqah"
          className="flex gap-2 overflow-x-auto px-4 py-1"
        >
          {data.pilihanHalaqah.map((p) => {
            const aktif = p.id === data.halaqah.id
            return (
              <Link
                key={p.id}
                href={tautanHariIni(p.id)}
                scroll={false}
                aria-current={aktif ? 'page' : undefined}
                className="sh inline-flex min-h-[var(--tinggi-chip)] shrink-0 items-center rounded-full px-3"
                style={
                  aktif
                    ? {
                        background: 'var(--langit-teks)',
                        color: 'var(--langit)',
                        fontWeight: 600,
                      }
                    : {
                        background:
                          'color-mix(in srgb, var(--langit-teks) 12%, transparent)',
                        color: 'var(--langit-teks)',
                      }
                }
              >
                {p.nama}
              </Link>
            )
          })}
        </nav>
      ) : null}

      <div className="relative mx-auto max-w-[420px] px-4 pt-2">
        <BusurKelengkapan nilai={nilai} tanggal={h.tanggal} />
        <div className="relative -mt-[17%] px-6 text-center">
          <p
            className="fn break-words"
            style={{ color: 'var(--langit-teks2)' }}
          >
            {data.halaqah.nama}
            {ramadhan ? ` · Hari ke-${h.tanggal} Ramadhan` : ''}
          </p>
          <h2 className="t2 tabular-nums">{labelHijriah(h)}</h2>
          <p className="sh" style={{ color: 'var(--langit-teks2)' }}>
            {malam
              ? `Malam ${NAMA_HARI[indeksHari(hari)]}, sejak maghrib ${maghrib}`
              : tanggalMasehi(hari)}
          </p>
        </div>
      </div>
      <p className="hl px-4 pt-3 pb-4 text-center" aria-live="polite">
        {nilai.length
          ? `${terpenuhi} dari ${nilai.length} amalan terpenuhi`
          : 'Tidak ada amalan yang dihitung hari ini'}
      </p>
      <div aria-hidden>
        {['g1', 'g2', 'g3'].map((g) => (
          <div key={g} className="h-2" style={{ background: `var(--${g})` }} />
        ))}
      </div>
    </section>
  )
}
