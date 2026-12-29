import { HARI_PENDEK, indeksHari, tanggalMasehi } from '@/lib/domain/hari-ini'
import { hijriah, type GeserBulan } from '@/lib/domain/hijriah'
import type { BarisTabel, Sel } from '@/lib/domain/rekap'

const nama: Record<Sel['keadaan'], string> = {
  penuh: 'Penuh',
  sebagian: 'Sebagian',
  tidak: 'Tidak melakukan',
  kosong: 'Belum diisi',
  'tidak-dihitung': 'Tidak dihitung',
  tiada: 'Tidak ada di daftar hari itu',
}

const gaya: Record<Sel['keadaan'], React.CSSProperties> = {
  penuh: { background: 'var(--jadi)' },
  sebagian: {},
  tidak: {
    background:
      'repeating-linear-gradient(45deg, transparent 0 3px, var(--cincin) 3px 4px)',
    boxShadow: 'inset 0 0 0 1.5px var(--sek)',
  },
  kosong: { boxShadow: 'inset 0 0 0 1.5px var(--cincin)' },
  'tidak-dihitung': {
    height: 2,
    borderRadius: 1,
    background: 'var(--ter)',
  },
  tiada: { visibility: 'hidden' },
}

function Bulatan({ sel }: { sel: Pick<Sel, 'keadaan' | 'nilai'> }) {
  return (
    <span
      aria-hidden
      className="mx-auto block h-3.5 w-3.5 rounded-full"
      style={
        sel.keadaan === 'sebagian'
          ? {
              background: `conic-gradient(var(--jadi) 0 ${Math.round(
                sel.nilai * 100,
              )}%, var(--isi2) 0)`,
            }
          : gaya[sel.keadaan]
      }
    />
  )
}

export function TabelAmalan({
  judul,
  hari,
  baris,
  geserBulan,
}: {
  judul: string
  hari: string[]
  baris: BarisTabel[]
  geserBulan: GeserBulan
}) {
  const ada = new Set(baris.flatMap((b) => b.sel.map((s) => s.keadaan)))
  const legenda = (
    ['penuh', 'sebagian', 'tidak', 'kosong', 'tidak-dihitung'] as const
  ).filter((k) => ada.has(k))

  return (
    <section className="flex flex-col gap-2">
      <h2 className="fn px-4 text-sek">{judul}</h2>
      <div className="squircle overflow-hidden bg-kartu py-2">
        <table className="w-full table-fixed border-collapse">
          <caption className="sr-only">{judul}</caption>
          <thead>
            <tr>
              <th scope="col" className="w-[38%] pl-4 text-left">
                <span className="sr-only">Amalan</span>
              </th>
              {hari.map((h) => (
                <th
                  key={h}
                  scope="col"
                  className="c1 pb-1 font-normal text-sek"
                >
                  <span aria-hidden>
                    {HARI_PENDEK[indeksHari(h)]}
                    <br />
                    {hijriah(h, { geserBulan }).tanggal}
                  </span>
                  <span className="sr-only">{tanggalMasehi(h)}</span>
                </th>
              ))}
              <th aria-hidden className="w-2" />
            </tr>
          </thead>
          <tbody>
            {baris.map((b) => (
              <tr key={b.id} className="border-t border-garis">
                <th
                  scope="row"
                  className="sh py-2.5 pr-2 pl-4 text-left font-normal break-words"
                >
                  {b.nama}
                </th>
                {b.sel.map((s) => (
                  <td key={s.hari}>
                    <Bulatan sel={s} />
                    <span className="sr-only">
                      {nama[s.keadaan]}
                      {s.plus ? ', plus' : ''}
                    </span>
                  </td>
                ))}
                <td aria-hidden />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul
        aria-hidden
        className="fn flex flex-wrap gap-x-4 gap-y-1 px-4 text-sek"
      >
        {legenda.map((k) => (
          <li key={k} className="flex items-center gap-1.5">
            <span className="w-3.5">
              <Bulatan sel={{ keadaan: k, nilai: 0.5 }} />
            </span>
            {nama[k]}
          </li>
        ))}
      </ul>
    </section>
  )
}
