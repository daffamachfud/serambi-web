'use client'

import { useState } from 'react'
import {
  ArrowDown,
  ArrowsDownUp,
  ArrowUp,
  ListChecks,
  Plus,
} from '@phosphor-icons/react/dist/ssr'
import { AlertDialog } from '@/components/ui/AlertDialog'
import { Chip } from '@/components/ui/Chip'
import { Group } from '@/components/ui/Group'
import { Row } from '@/components/ui/Row'
import { Segmented } from '@/components/ui/Segmented'
import { Sheet } from '@/components/ui/Sheet'
import { useToast } from '@/components/ui/Toast'
import { NAMA_BULAN, namaBulan } from '@/lib/domain/hijriah'
import {
  labelDaftar,
  namaDaftarMusiman,
  pindah,
  sudahAda,
  teksCara,
  type DaftarKelola,
  type KelompokContoh,
} from '@/lib/domain/kelola-amalan'
import type { Amalan } from '@/lib/domain/types'
import {
  buatDaftarMusiman,
  hapusDaftarMusiman,
  tambahDariContoh,
  urutkanAmalan,
} from '@/server/actions/amalan'
import { EditorAmalan } from './EditorAmalan'
import { useAksi } from './useAksi'

const ikonTambah = <Plus size={22} className="text-tint" aria-hidden />

function Galat({ pesan }: { pesan: string }) {
  return pesan ? (
    <p role="alert" className="sh px-4 text-merah">
      {pesan}
    </p>
  ) : null
}

function LembarContoh({
  halaqahId,
  daftar,
  pustaka,
  onTutup,
}: {
  halaqahId: string
  daftar: DaftarKelola
  pustaka: KelompokContoh[]
  onTutup: () => void
}) {
  const { tampilkan } = useToast()
  const { pending, pesan, jalankan } = useAksi()
  const [ditambah, setDitambah] = useState<string[]>([])

  return (
    <Sheet
      terbuka
      judul="Contoh amalan"
      kiri={null}
      aksi="Selesai"
      onAksi={onTutup}
      onTutup={onTutup}
    >
      <div className="flex flex-col gap-5 pt-2" aria-busy={pending}>
        <p className="fn px-4 text-sek">
          Ditambahkan ke daftar {daftar.nama}. Semua contoh bisa diubah
          setelahnya, termasuk pilihan dan nilainya.
        </p>
        <Galat pesan={pesan} />
        {pustaka.map((k) => (
          <Group key={k.nama} judul={k.nama}>
            {k.amalan.map((a) => {
              const ada =
                sudahAda(daftar.amalan, a.nama) || ditambah.includes(a.nama)
              return (
                <Row
                  key={a.nama}
                  judul={a.nama}
                  subjudul={teksCara(a)}
                  nilai={ada ? 'Sudah ada' : undefined}
                  kanan={ada ? undefined : ikonTambah}
                  onClick={
                    ada
                      ? undefined
                      : () =>
                          jalankan(
                            () =>
                              tambahDariContoh({
                                halaqahId,
                                daftarId: daftar.id,
                                kelompok: k.nama,
                                nama: a.nama,
                              }),
                            () => {
                              setDitambah((x) => [...x, a.nama])
                              tampilkan(`${a.nama} ditambahkan`)
                            },
                          )
                  }
                />
              )
            })}
          </Group>
        ))}
      </div>
    </Sheet>
  )
}

function LembarUrutan({
  halaqahId,
  daftar,
  onTutup,
}: {
  halaqahId: string
  daftar: DaftarKelola
  onTutup: () => void
}) {
  const { tampilkan } = useToast()
  const { pending, pesan, jalankan } = useAksi()
  const [urutan, setUrutan] = useState(daftar.amalan)

  return (
    <Sheet
      terbuka
      judul="Ubah urutan"
      aksi={pending ? 'Menyimpan' : 'Simpan'}
      aksiMati={pending}
      onAksi={() =>
        jalankan(
          () =>
            urutkanAmalan({
              halaqahId,
              daftarId: daftar.id,
              ids: urutan.map((a) => a.id),
            }),
          () => {
            tampilkan('Urutan disimpan')
            onTutup()
          },
        )
      }
      onTutup={onTutup}
    >
      <div className="flex flex-col gap-3 pt-2">
        <Galat pesan={pesan} />
        <Group catatan="Anggota melihat amalan sesuai urutan ini.">
          <ol>
            {urutan.map((a, i) => (
              <li
                key={a.id}
                className="flex min-h-[52px] items-center gap-1 border-b border-garis py-1 pr-1 pl-4 last:border-b-0"
              >
                <span className="bd min-w-0 flex-1 break-words">{a.nama}</span>
                {(
                  [
                    ['Naikkan', -1, ArrowUp],
                    ['Turunkan', 1, ArrowDown],
                  ] as const
                ).map(([label, n, Ikon]) => (
                  <button
                    key={label}
                    type="button"
                    aria-label={`${label} ${a.nama}`}
                    disabled={i + n < 0 || i + n >= urutan.length}
                    onClick={() => setUrutan((x) => pindah(x, i, i + n))}
                    className="flex h-[var(--sentuh)] w-[var(--sentuh)] shrink-0 items-center justify-center text-tint disabled:text-ter disabled:opacity-40"
                  >
                    <Ikon size={20} aria-hidden />
                  </button>
                ))}
              </li>
            ))}
          </ol>
        </Group>
      </div>
    </Sheet>
  )
}

function LembarMusiman({
  halaqahId,
  dipakai,
  bulanIni,
  onTutup,
  onJadi,
}: {
  halaqahId: string
  dipakai: number[]
  bulanIni: number
  onTutup: () => void
  onJadi: (id: string) => void
}) {
  const { tampilkan } = useToast()
  const { pending, pesan, jalankan } = useAksi()
  const [tanya, setTanya] = useState(false)

  function buat(bulan: number) {
    jalankan(
      () => buatDaftarMusiman({ halaqahId, bulan }),
      (hasil) => {
        tampilkan(`Daftar ${namaDaftarMusiman(bulan)} dibuat`)
        if (hasil.id) onJadi(hasil.id)
        onTutup()
      },
    )
  }

  return (
    <>
      <Sheet terbuka judul="Daftar musiman" onTutup={onTutup}>
        <div className="flex flex-col gap-3 pt-2" aria-busy={pending}>
          <Galat pesan={pesan} />
          <Group catatan="Isinya disalin dari daftar harian, lalu bisa kamu ubah. Daftar ini aktif otomatis setiap bulan itu tiba.">
            {NAMA_BULAN.map((nama, i) => {
              const bulan = i + 1
              const ada = dipakai.includes(bulan)
              return (
                <Row
                  key={nama}
                  judul={nama}
                  subjudul={bulan === bulanIni ? 'Bulan ini' : undefined}
                  nilai={ada ? 'Sudah punya daftar' : undefined}
                  onClick={
                    ada
                      ? undefined
                      : () =>
                          bulan === bulanIni ? setTanya(true) : buat(bulan)
                  }
                />
              )
            })}
          </Group>
        </div>
      </Sheet>
      <AlertDialog
        terbuka={tanya}
        judul={`Buat daftar ${namaBulan(bulanIni)}?`}
        pesan="Sekarang bulan ini, jadi daftarnya langsung dipakai. Isian anggota hari ini dimulai lagi dari kosong, isian hari sebelumnya tetap tersimpan."
        aksi="Buat"
        onBatal={() => setTanya(false)}
        onAksi={() => {
          setTanya(false)
          buat(bulanIni)
        }}
      />
    </>
  )
}

type Lembar =
  | { jenis: 'editor'; amalan: Amalan | null }
  | { jenis: 'contoh' }
  | { jenis: 'urutan' }
  | { jenis: 'musiman' }

type Props = {
  halaqahId: string
  daftar: DaftarKelola[]
  aktifId: string
  bulanIni: number
  pustaka: KelompokContoh[]
}

export function KelolaAmalan({
  halaqahId,
  daftar,
  aktifId,
  bulanIni,
  pustaka,
}: Props) {
  const { tampilkan } = useToast()
  const { pending, pesan, jalankan } = useAksi()
  const [pilih, setPilih] = useState(aktifId)
  const [lembar, setLembar] = useState<Lembar | null>(null)
  const [hapus, setHapus] = useState(false)

  const d = daftar.find((x) => x.id === pilih) ?? daftar[0]
  if (!d) return null
  const kosong = d.amalan.length === 0
  const dipakai = d.id === aktifId
  const bulan = d.bulanHijriah === null ? '' : namaBulan(d.bulanHijriah)
  const tutup = () => setLembar(null)

  return (
    <div className="flex flex-col gap-5 px-4 pt-3 pb-6" aria-busy={pending}>
      {daftar.length > 1 && daftar.length <= 3 ? (
        <Segmented
          label="Pilih daftar"
          nilai={d.id}
          onChange={setPilih}
          opsi={daftar.map((x) => ({ nilai: x.id, label: labelDaftar(x) }))}
        />
      ) : null}
      {daftar.length > 3 ? (
        <div
          role="group"
          aria-label="Pilih daftar"
          className="-mx-4 flex gap-2 overflow-x-auto px-4"
        >
          {daftar.map((x) => (
            <Chip
              key={x.id}
              terpilih={x.id === d.id}
              onClick={() => setPilih(x.id)}
              className="shrink-0 whitespace-nowrap"
            >
              {labelDaftar(x)}
            </Chip>
          ))}
        </div>
      ) : null}

      <section className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3 px-4">
          <h2 className="t3">{d.nama}</h2>
          {dipakai ? (
            <span className="fn shrink-0 text-ok">Dipakai sekarang</span>
          ) : null}
        </div>
        <Group
          catatan={
            d.bulanHijriah === null
              ? 'Dipakai di bulan yang tidak punya daftar musiman. Perubahan berlaku mulai hari ini.'
              : `Aktif otomatis selama ${bulan} menurut kalender halaqah, lalu kembali ke daftar harian.`
          }
        >
          {d.amalan.map((a) => (
            <Row
              key={a.id}
              judul={a.nama}
              subjudul={teksCara({
                ...a,
                tanda: a.tanda ?? null,
                target: a.target ?? null,
                targetSepekan: a.targetSepekan ?? null,
                satuan: a.satuan ?? null,
              })}
              chevron
              onClick={() => setLembar({ jenis: 'editor', amalan: a })}
            />
          ))}
          <Row
            judul="Tambah amalan"
            sorot
            kiri={ikonTambah}
            onClick={() => setLembar({ jenis: 'editor', amalan: null })}
          />
          <Row
            judul={kosong ? 'Mulai dari contoh amalan' : 'Ambil dari contoh'}
            subjudul={
              kosong ? 'Pilih satu per satu, lalu ubah sesukamu' : undefined
            }
            sorot
            kiri={<ListChecks size={22} className="text-tint" aria-hidden />}
            onClick={() => setLembar({ jenis: 'contoh' })}
          />
          {d.amalan.length > 1 ? (
            <Row
              judul="Ubah urutan"
              sorot
              kiri={
                <ArrowsDownUp size={22} className="text-tint" aria-hidden />
              }
              onClick={() => setLembar({ jenis: 'urutan' })}
            />
          ) : null}
        </Group>
      </section>

      <Group>
        <Row
          judul="Tambah daftar musiman"
          sorot
          kiri={ikonTambah}
          onClick={() => setLembar({ jenis: 'musiman' })}
        />
        {d.bulanHijriah !== null ? (
          <Row
            judul={`Hapus daftar ${d.nama}`}
            bahaya
            onClick={() => setHapus(true)}
          />
        ) : null}
      </Group>
      <Galat pesan={pesan} />

      {lembar?.jenis === 'editor' ? (
        <EditorAmalan
          halaqahId={halaqahId}
          daftarId={d.id}
          amalan={lembar.amalan}
          onTutup={tutup}
        />
      ) : null}
      {lembar?.jenis === 'contoh' ? (
        <LembarContoh
          halaqahId={halaqahId}
          daftar={d}
          pustaka={pustaka}
          onTutup={tutup}
        />
      ) : null}
      {lembar?.jenis === 'urutan' ? (
        <LembarUrutan halaqahId={halaqahId} daftar={d} onTutup={tutup} />
      ) : null}
      {lembar?.jenis === 'musiman' ? (
        <LembarMusiman
          halaqahId={halaqahId}
          dipakai={daftar.flatMap((x) => x.bulanHijriah ?? [])}
          bulanIni={bulanIni}
          onTutup={tutup}
          onJadi={setPilih}
        />
      ) : null}

      <AlertDialog
        terbuka={hapus}
        judul={`Hapus daftar ${d.nama}?`}
        pesan={
          dipakai
            ? 'Mulai hari ini halaqah kembali memakai daftar harian. Isian anggota di hari sebelumnya tetap tersimpan.'
            : `${bulan} akan memakai daftar harian. Isian anggota yang sudah ada tetap tersimpan.`
        }
        aksi="Hapus"
        bahaya
        onBatal={() => setHapus(false)}
        onAksi={() => {
          setHapus(false)
          jalankan(
            () => hapusDaftarMusiman({ halaqahId, daftarId: d.id }),
            () => {
              tampilkan(`Daftar ${d.nama} dihapus`)
              setPilih('')
            },
          )
        }}
      />
    </div>
  )
}
