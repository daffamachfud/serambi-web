'use client'

import { useId, useState } from 'react'
import { Check, X } from '@phosphor-icons/react/dist/ssr'
import {
  formatAngka,
  isiGrup,
  ketukAmalan,
  teksIsian,
  ubahBagian,
  type Isian,
} from '@/lib/domain/hari-ini'
import { nilaiSatu, statusIsian } from '@/lib/domain/nilai'
import type { Amalan, KodeIsian, StatusIsian } from '@/lib/domain/types'
import { cn } from '@/lib/utils/cn'
import { PilihanLain } from './PilihanLain'

function Lingkaran({
  status,
  nilai,
  label,
  kecil = false,
  penuh = false,
  disabled,
  onClick,
}: {
  status: StatusIsian | 'kosong'
  nilai: number
  label: string
  kecil?: boolean
  penuh?: boolean
  disabled: boolean
  onClick: () => void
}) {
  const warna = penuh ? 'var(--jadit)' : 'var(--jadi)'
  const dasar = penuh
    ? 'color-mix(in srgb, var(--jadit) 20%, transparent)'
    : 'var(--isi2)'
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={
        status === 'penuh' ? true : status === 'sebagian' ? 'mixed' : false
      }
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full disabled:cursor-default',
        kecil ? 'h-10 w-10' : '-m-1 h-11 w-11',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'flex items-center justify-center rounded-full transition-colors motion-reduce:transition-none',
          kecil ? 'h-9 w-9' : 'h-9 w-9',
          status === 'kosong' && 'border-[1.6px]',
          status === 'tidak' && 'border-[1.6px]',
        )}
        style={{
          borderColor:
            status === 'kosong'
              ? penuh
                ? 'var(--jadit)'
                : 'var(--ter)'
              : penuh
                ? 'var(--jadit)'
                : 'var(--sek)',
          color:
            status === 'penuh'
              ? kecil && !penuh
                ? 'var(--jadit)'
                : 'var(--cekt)'
              : penuh
                ? 'var(--jadit)'
                : 'var(--sek)',
          ...(status === 'penuh'
            ? {
                background: kecil && !penuh ? 'var(--jadi)' : 'var(--cek)',
              }
            : {}),
          ...(status === 'sebagian'
            ? {
                background: `conic-gradient(${warna} 0 ${Math.round(nilai * 100)}%, ${dasar} 0)`,
              }
            : {}),
        }}
      >
        {status === 'penuh' ? <Check size={18} weight="bold" /> : null}
        {status === 'tidak' ? <X size={16} weight="bold" /> : null}
      </span>
    </button>
  )
}

export function KartuAmalan({
  amalan: a,
  isian,
  terkunci,
  pekanan,
  onUbah,
}: {
  amalan: Amalan
  isian?: Isian
  terkunci: boolean
  pekanan?: number
  onUbah: (kode: KodeIsian | null) => void
}) {
  const [buka, setBuka] = useState(false)
  const id = useId()
  const penuh = isian?.status === 'penuh'
  const kode = isian?.kode ?? null
  const grup = isiGrup(a, kode)
  const tampilBobot = (bobot: number) => bobot !== 1 || a.satuan === 'rakaat'

  return (
    <article
      aria-label={a.nama}
      className={cn(
        'rounded-[var(--radius-kartu)] px-4 py-3.5 transition-colors motion-reduce:transition-none',
        penuh ? 'kartu-amalan-penuh' : 'bg-kartu text-teks',
      )}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="hl break-words">{a.nama}</h3>
          <p
            className={cn(
              'fn mt-0.5 break-words',
              penuh ? 'sub-amalan' : 'text-sek',
            )}
          >
            {teksIsian(a, isian)}
            {a.targetSepekan
              ? ` · ${pekanan ?? 0} dari ${a.targetSepekan} kali pekan ini`
              : ''}
            {isian?.plus ? (
              <span className="c1 ml-1.5 inline-flex rounded-full bg-amber px-2 font-semibold text-[#14213d]">
                Plus
              </span>
            ) : null}
          </p>
          {!a.aktif ? (
            <p className={cn('fn mt-1', penuh ? 'sub-amalan' : 'text-sek')}>
              Amalan ini sudah dihapus dari daftar
            </p>
          ) : null}
        </div>
        <Lingkaran
          status={isian?.status ?? 'kosong'}
          nilai={isian?.nilai ?? 0}
          label={`${a.nama}, ${penuh ? 'sudah' : 'tandai sudah'}`}
          penuh={penuh}
          disabled={terkunci}
          onClick={() => onUbah(ketukAmalan(a, isian))}
        />
      </div>

      {a.jenis === 'grup' ? (
        <div className="mt-3 flex flex-wrap gap-x-2 gap-y-3">
          {a.bagian.map((b) => {
            const x = grup[b.id]
            const nilai = x ? nilaiSatu(b.pilihan, x) : 0
            const status = x ? statusIsian(nilai) : 'kosong'
            const dipilih =
              x && typeof x === 'object'
                ? b.pilihan.find((p) => p.id === x.p)?.nama
                : undefined
            return (
              <div
                key={b.id}
                className="flex w-[60px] flex-col items-center gap-1 text-center"
              >
                <Lingkaran
                  kecil
                  status={status}
                  nilai={nilai}
                  label={`${a.nama}, ${b.nama}`}
                  penuh={penuh}
                  disabled={terkunci}
                  onClick={() =>
                    onUbah(
                      ubahBagian(
                        a,
                        kode,
                        b.id,
                        status === 'penuh' ? null : 'ok',
                      ),
                    )
                  }
                />
                <span className="c1 max-w-full break-words">
                  {b.nama}
                  {tampilBobot(b.bobot) ? (
                    <span
                      className={cn('block', penuh ? 'sub-amalan' : 'text-sek')}
                    >
                      {formatAngka(b.bobot)} {a.satuan ?? ''}
                    </span>
                  ) : null}
                  {dipilih ? <span className="block">{dipilih}</span> : null}
                </span>
              </div>
            )
          })}
        </div>
      ) : null}

      {buka && !terkunci ? (
        <PilihanLain
          id={id}
          amalan={a}
          kode={kode}
          penuh={penuh}
          onUbah={onUbah}
        />
      ) : null}

      {!terkunci ? (
        <button
          type="button"
          aria-expanded={buka}
          aria-controls={buka ? id : undefined}
          onClick={() => setBuka(!buka)}
          className={cn(
            'fn -mb-3 mt-1 flex min-h-[var(--sentuh)] items-center font-semibold',
            penuh ? 'text-[var(--jadit)]' : 'text-tint',
          )}
        >
          {buka
            ? 'Tutup pilihan'
            : a.jenis === 'grup'
              ? 'Pilihan tiap bagian'
              : 'Pilihan lain'}
        </button>
      ) : null}
    </article>
  )
}
