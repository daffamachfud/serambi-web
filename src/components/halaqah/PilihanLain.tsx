'use client'

import { Chip } from '@/components/ui/Chip'
import { Stepper } from '@/components/ui/Stepper'
import {
  formatAngka,
  isiGrup,
  samaKode,
  ubahBagian,
} from '@/lib/domain/hari-ini'
import type { Amalan, KodeIsian, KodeSatu } from '@/lib/domain/types'
import { cn } from '@/lib/utils/cn'

export function PilihanLain({
  id,
  amalan: a,
  kode,
  penuh,
  onUbah,
}: {
  id: string
  amalan: Amalan
  kode: KodeIsian | null
  penuh: boolean
  onUbah: (kode: KodeIsian | null) => void
}) {
  function pilihan(
    label: string,
    terpilih: boolean,
    klik: () => void,
    key = label,
  ) {
    return (
      <Chip
        key={key}
        terpilih={terpilih}
        onClick={klik}
        className={cn(
          'h-auto min-h-[var(--tinggi-chip)] py-1.5 text-left',
          penuh && 'chip-amalan-penuh',
        )}
      >
        {label}
      </Chip>
    )
  }

  const grup = isiGrup(a, kode)

  return (
    <div id={id} className="mt-3">
      {a.jenis === 'satu' ? (
        <div className="flex flex-wrap gap-2">
          {a.pilihan.map((p) =>
            pilihan(
              p.nama + (p.nilai === 'plus' ? ', plus' : ''),
              samaKode(kode, { p: p.id }),
              () => onUbah({ p: p.id }),
              p.id,
            ),
          )}
          {pilihan('Tidak melakukan', kode === 'x', () => onUbah('x'))}
          {kode !== null
            ? pilihan('Kosongkan', false, () => onUbah(null))
            : null}
        </div>
      ) : null}

      {a.jenis === 'jumlah' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="sh">
              {a.satuan ? `${a.satuan} hari ini` : 'Jumlah hari ini'}
            </span>
            <div className={cn(penuh && 'stepper-amalan-penuh')}>
              <Stepper
                nilai={typeof kode === 'number' ? kode : 0}
                min={0}
                max={100_000}
                label={a.nama}
                onChange={(n) => onUbah(n)}
              />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {pilihan('Tidak melakukan', kode === 0, () => onUbah(0))}
            {kode !== null
              ? pilihan('Kosongkan', false, () => onUbah(null))
              : null}
          </div>
        </>
      ) : null}

      {a.jenis === 'grup' ? (
        <div className="flex flex-col gap-4">
          {a.bagian.map((b) => {
            const x = grup[b.id]
            const pilih = (nilai: KodeSatu) =>
              onUbah(
                ubahBagian(
                  a,
                  kode,
                  b.id,
                  samaKode(x ?? null, nilai) ? null : nilai,
                ),
              )
            return (
              <div key={b.id} role="group" aria-label={b.nama}>
                <p className="fn mb-2 font-semibold">
                  {b.nama}
                  {b.bobot !== 1 || a.satuan === 'rakaat'
                    ? `, ${formatAngka(b.bobot)} ${a.satuan ?? ''}`.trimEnd()
                    : ''}
                </p>
                <div className="flex flex-wrap gap-2">
                  {pilihan(
                    a.tanda && a.tanda !== 'Sesuai rakaat' ? a.tanda : 'Sudah',
                    x === 'ok',
                    () => pilih('ok'),
                    'ok',
                  )}
                  {b.pilihan.map((p) =>
                    pilihan(
                      p.nama + (p.nilai === 'plus' ? ', plus' : ''),
                      samaKode(x ?? null, { p: p.id }),
                      () => pilih({ p: p.id }),
                      `p-${p.id}`,
                    ),
                  )}
                  {pilihan('Tidak', x === 'x', () => pilih('x'), 'x')}
                </div>
              </div>
            )
          })}
          {kode !== null ? (
            <div className="flex">
              {pilihan('Kosongkan', false, () => onUbah(null))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
