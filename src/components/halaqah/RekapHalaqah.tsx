'use client'

import { useState } from 'react'
import { Avatar } from '@/components/ui/Avatar'
import { Group } from '@/components/ui/Group'
import { Row } from '@/components/ui/Row'
import { Segmented } from '@/components/ui/Segmented'
import {
  persen,
  teksOrang,
  teksRekapGrup,
  type Rentang,
  type RingkasRekap,
} from '@/lib/domain/rekap'
import { TigaAngka } from './TigaAngka'

const opsi = [
  { nilai: 'hari' as const, label: 'Hari ini' },
  { nilai: 'pekan' as const, label: 'Pekan' },
  { nilai: 'bulan' as const, label: 'Bulan' },
]

const labelRata: Record<Rentang, string> = {
  hari: 'rata-rata hari ini',
  pekan: 'rata-rata pekan',
  bulan: 'rata-rata bulan',
}

export function RekapHalaqah({
  id,
  nama,
  rekap,
  keterangan,
}: {
  id: string
  nama: string
  rekap: Record<Rentang, RingkasRekap>
  keterangan: Record<Rentang, string>
}) {
  const [rentang, setRentang] = useState<Rentang>('pekan')
  const r = rekap[rentang]

  return (
    <>
      <Segmented
        label="Rentang rekap"
        nilai={rentang}
        opsi={opsi}
        onChange={setRentang}
      />
      <TigaAngka
        angka={[
          { nilai: `${r.sudahIsi}/${r.orang.length}`, label: 'isi hari ini' },
          { nilai: persen(r.rata), label: labelRata[rentang] },
          { nilai: String(r.perluDisapa), label: 'perlu disapa' },
        ]}
        catatan={`${keterangan[rentang]}. Hari yang tidak dihitung tidak mengurangi persentase.`}
      />
      <Group judul="Anggota" catatan="Persentase hanya terlihat oleh host.">
        {r.orang.map((o) => (
          <Row
            key={o.id}
            href={`/pantau/${id}/${encodeURIComponent(o.id)}`}
            judul={o.saya ? `${o.nama} (kamu)` : o.nama}
            subjudul={teksOrang(o)}
            peringatan={o.perluDisapa}
            kiri={<Avatar nama={o.nama} ukuran={40} />}
            kanan={
              o.rata === null ? (
                <span className="fn shrink-0 text-sek">Tidak dihitung</span>
              ) : (
                <span className="flex w-14 shrink-0 flex-col items-end gap-1.5">
                  <span className="bd tabular-nums">{persen(o.rata)}</span>
                  <span
                    aria-hidden
                    className="h-1 w-full overflow-hidden rounded-full bg-isi2"
                  >
                    <span
                      className="block h-full rounded-full bg-jadi"
                      style={{ width: persen(o.rata) }}
                    />
                  </span>
                </span>
              )
            }
            chevron
          />
        ))}
      </Group>
      <div className="flex flex-col gap-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(
            teksRekapGrup(nama, keterangan[rentang], rentang, r),
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hl flex min-h-[var(--tinggi-tombol)] items-center justify-center rounded-[var(--radius-tombol)] bg-isi px-4 text-teks"
        >
          Rekap ke grup WA
        </a>
        <p className="fn px-4 text-sek">
          Hanya ringkasan halaqah, tanpa nama dan angka per orang.
        </p>
      </div>
    </>
  )
}
