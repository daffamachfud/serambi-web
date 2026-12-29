import Link from 'next/link'
import {
  bacaCatatanIsian,
  bacaRentangTerisi,
  GalatIsian,
  type KonteksIsian,
} from '@/lib/db/isian'
import { pathBulan } from '@/lib/domain/bulan'
import { hijriah, namaBulan } from '@/lib/domain/hijriah'
import { persen } from '@/lib/domain/rekap'
import {
  hariRaport,
  rentangHari,
  ringkasPeriode,
  type BulanRaport,
} from '@/lib/domain/raport'
import { judulRewind, tautanRewind, warnaRewind } from '@/lib/domain/rewind'
import { LingkarHari } from './LingkarHari'

const BULAN_DI_RAK = 12
const kelasKartu =
  'relative h-28 w-[150px] shrink-0 overflow-hidden rounded-[var(--radius-kartu)] p-3 text-left'

function KartuBulan({
  halaqahId,
  bulan,
}: {
  halaqahId: string
  bulan: BulanRaport
}) {
  const w = warnaRewind(bulan.bulan)
  return (
    <Link
      href={tautanRewind(halaqahId, bulan.kunci)}
      aria-label={judulRewind(bulan)}
      className={kelasKartu}
      style={{ background: w.latar, color: '#F5F1E8' }}
    >
      <span className="hl relative z-10 block max-w-[84px]">
        {namaBulan(bulan.bulan)}
      </span>
      <span className="fn relative z-10 block opacity-80">{bulan.tahun}</span>
      <svg
        aria-hidden
        width="78"
        height="78"
        viewBox="-39 -39 78 78"
        className="absolute top-3.5 -right-3.5"
      >
        <circle r="36" fill={w.gelap} />
        <path d={pathBulan(bulan.bulan % 2 ? 26 : 4, 36)} fill={w.terang} />
      </svg>
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-1.5"
        style={{ background: w.gelap }}
      />
    </Link>
  )
}

export async function RakRewind({
  konteks: k,
  bulan,
  hariIni,
}: {
  konteks: KonteksIsian
  bulan: BulanRaport[]
  hariIni: string
}) {
  const kini = bulan[0]!
  const selesai = bulan.slice(1, 1 + BULAN_DI_RAK)

  let hasil
  try {
    hasil = await Promise.all([
      bacaCatatanIsian(k, kini.awal, hariIni, []),
      bacaRentangTerisi(k.halaqah.id, selesai),
    ])
  } catch (error) {
    if (error instanceof GalatIsian) return null
    throw error
  }

  const [catatan, terisi] = hasil
  const hari = hariRaport(
    { ...k, ...catatan, hariIni },
    rentangHari(kini.awal, kini.akhir),
  )
  const { rata } = ringkasPeriode(hari)
  const sisa = hari.filter((h) => h.mendatang).length
  const teksSisa = sisa > 0 ? `${sisa} hari lagi` : 'Hari terakhir'

  return (
    <section className="flex flex-col gap-2">
      <h2 className="fn px-4 text-sek">Rewind</h2>
      <div className="-mx-4 flex gap-2.5 overflow-x-auto px-4 [scrollbar-width:none]">
        <div className={`${kelasKartu} bg-isi`}>
          <p className="hl">{namaBulan(kini.bulan)}</p>
          <p className="fn text-sek">{teksSisa}</p>
          <p className="fn absolute bottom-3 left-3 text-sek tabular-nums">
            {persen(rata)}
          </p>
          <span className="absolute right-3 bottom-3">
            <LingkarHari
              tanggal={hijriah(hariIni, k.halaqah).tanggal}
              skor={rata}
              ukuran={40}
            />
          </span>
        </div>
        {selesai
          .filter((_, i) => terisi[i])
          .map((b) => (
            <KartuBulan key={b.kunci} halaqahId={k.halaqah.id} bulan={b} />
          ))}
      </div>
    </section>
  )
}
