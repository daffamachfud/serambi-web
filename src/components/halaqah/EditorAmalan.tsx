'use client'

import { useState } from 'react'
import { MinusCircle, Plus } from '@phosphor-icons/react/dist/ssr'
import { AlertDialog } from '@/components/ui/AlertDialog'
import { Button } from '@/components/ui/Button'
import { Group } from '@/components/ui/Group'
import { Kolom } from '@/components/ui/Kolom'
import { Row } from '@/components/ui/Row'
import { Segmented } from '@/components/ui/Segmented'
import { Sheet } from '@/components/ui/Sheet'
import { Stepper } from '@/components/ui/Stepper'
import { Switch } from '@/components/ui/Switch'
import { useToast } from '@/components/ui/Toast'
import { formatAngka } from '@/lib/domain/hari-ini'
import {
  BATAS_BAGIAN,
  BATAS_BOBOT,
  BATAS_PILIHAN,
  bacaAngka,
  drafDari,
  drafKosong,
  galatDraf,
  OPSI_NILAI,
  PENJELASAN_CARA,
  rapikanDraf,
  type DrafAmalan,
} from '@/lib/domain/kelola-amalan'
import type { Amalan, Bagian, Pilihan } from '@/lib/domain/types'
import { hapusAmalan, simpanAmalan } from '@/server/actions/amalan'
import { useAksi } from './useAksi'

function idBaru(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`
}

function EditorPilihan({
  pilihan,
  ubah,
}: {
  pilihan: Pilihan[]
  ubah: (pilihan: Pilihan[]) => void
}) {
  const ganti = (id: string, baru: Partial<Pilihan>) =>
    ubah(pilihan.map((p) => (p.id === id ? { ...p, ...baru } : p)))

  return (
    <Group
      judul="Pilihan lain"
      catatan={
        'Lingkaran Sudah dan "Tidak melakukan" selalu ada untuk anggota. Pilihan plus dihitung penuh, lalu diberi catatan plus tanpa menambah persen.'
      }
    >
      {pilihan.map((p, i) => {
        const nilai = String(p.nilai)
        const dikenal = OPSI_NILAI.some((o) => o.nilai === nilai)
        return (
          <div
            key={p.id}
            className="flex min-h-[52px] items-center gap-2 border-b border-garis py-1 pr-1 pl-4"
          >
            <input
              aria-label={`Nama pilihan ${i + 1}`}
              value={p.nama}
              maxLength={80}
              placeholder="Misalnya, 2 rakaat"
              onChange={(e) => ganti(p.id, { nama: e.target.value })}
              className="bd min-w-0 flex-1 bg-transparent py-2 text-teks outline-none placeholder:text-ter"
            />
            <select
              aria-label={`Nilai pilihan ${i + 1}`}
              value={nilai}
              onChange={(e) =>
                ganti(p.id, {
                  nilai:
                    e.target.value === 'plus' ? 'plus' : Number(e.target.value),
                })
              }
              className="fn h-9 max-w-[148px] shrink-0 rounded-[8px] bg-isi px-2 text-teks"
            >
              {dikenal ? null : (
                <option value={nilai}>
                  Sebagian, {Math.round(Number(p.nilai) * 100)}%
                </option>
              )}
              {OPSI_NILAI.map((o) => (
                <option key={o.nilai} value={o.nilai}>
                  {o.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              aria-label={`Hapus pilihan ${i + 1}`}
              onClick={() => ubah(pilihan.filter((x) => x.id !== p.id))}
              className="flex h-[var(--sentuh)] w-[var(--sentuh)] shrink-0 items-center justify-center text-merah"
            >
              <MinusCircle size={22} weight="fill" aria-hidden />
            </button>
          </div>
        )
      })}
      {pilihan.length < BATAS_PILIHAN ? (
        <Row
          judul="Tambah pilihan"
          sorot
          kiri={<Plus size={22} className="text-tint" aria-hidden />}
          onClick={() =>
            ubah([...pilihan, { id: idBaru(), nama: '', nilai: 0.5 }])
          }
        />
      ) : null}
    </Group>
  )
}

function EditorBagian({
  bagian,
  satuan,
  ubah,
  hapus,
}: {
  bagian: Bagian
  satuan: string
  ubah: (bagian: Bagian) => void
  hapus: () => void
}) {
  return (
    <div className="flex flex-col gap-5 pt-2">
      <Group catatan="Bobot menentukan porsi bagian ini di nilai grup. Rawatib memakai jumlah rakaat.">
        <Kolom
          label="Nama"
          nilai={bagian.nama}
          ubah={(nama) => ubah({ ...bagian, nama })}
          contoh="Misalnya, Subuh"
          maks={80}
        />
        <Row
          judul="Bobot"
          subjudul={satuan || undefined}
          kanan={
            <Stepper
              label="Bobot"
              nilai={bagian.bobot}
              min={1}
              max={BATAS_BOBOT}
              onChange={(bobot) => ubah({ ...bagian, bobot })}
            />
          }
        />
      </Group>
      <EditorPilihan
        pilihan={bagian.pilihan}
        ubah={(pilihan) => ubah({ ...bagian, pilihan })}
      />
      <Button varian="bahaya" onClick={hapus}>
        Hapus bagian ini
      </Button>
    </div>
  )
}

function keteranganBagian(b: Bagian, satuan: string): string {
  const pilihan = b.pilihan.map((p) => p.nama.trim()).filter(Boolean)
  return `Bobot ${[b.bobot, satuan].filter(Boolean).join(' ')}, ${
    pilihan.length ? pilihan.join(', ') : 'tanpa pilihan lain'
  }`
}

const contohSatuan = { jumlah: 'lembar', pekanan: 'hari', bulanan: 'kali' }

type Props = {
  halaqahId: string
  daftarId: string
  amalan: Amalan | null
  onTutup: () => void
}

export function EditorAmalan({ halaqahId, daftarId, amalan, onTutup }: Props) {
  const { tampilkan } = useToast()
  const { pending, pesan, setPesan, jalankan } = useAksi()
  const [draf, setDraf] = useState<DrafAmalan>(() =>
    amalan ? drafDari(amalan) : drafKosong(),
  )
  const [target, setTarget] = useState(
    amalan?.target ? formatAngka(amalan.target) : '',
  )
  const [bagianId, setBagianId] = useState<string | null>(null)
  const [tanya, setTanya] = useState<'buang' | 'hapus' | null>(null)
  const [awal] = useState(() => JSON.stringify([draf, target]))

  const ubah = (baru: Partial<DrafAmalan>) => {
    setPesan('')
    setDraf((d) => ({ ...d, ...baru }))
  }
  const ubahBagian = (baru: Bagian) =>
    ubah({ bagian: draf.bagian.map((b) => (b.id === baru.id ? baru : b)) })

  const satuan = draf.satuan?.trim() ?? ''
  const angka =
    draf.jenis === 'jumlah' ||
    draf.jenis === 'pekanan' ||
    draf.jenis === 'bulanan'
      ? draf.jenis
      : null
  const bagian = draf.bagian.find((b) => b.id === bagianId)

  function tutup() {
    if (pending) return
    if (JSON.stringify([draf, target]) === awal) onTutup()
    else setTanya('buang')
  }

  function kembaliKeGrup() {
    // Bagian baru yang belum diisi apa pun tidak perlu disimpan.
    ubah({
      bagian: draf.bagian.filter(
        (b) => b.nama.trim() || b.pilihan.some((p) => p.nama.trim()),
      ),
    })
    setBagianId(null)
  }

  function simpan() {
    const rapi = rapikanDraf({ ...draf, target: bacaAngka(target) })
    const galat = galatDraf(rapi)
    if (galat) {
      setPesan(galat)
      return
    }
    jalankan(
      () =>
        simpanAmalan({
          halaqahId,
          daftarId,
          amalanId: amalan?.id ?? null,
          draf: rapi,
        }),
      () => {
        tampilkan(amalan ? 'Amalan diubah' : `${rapi.nama} ditambahkan`)
        onTutup()
      },
    )
  }

  if (bagian) {
    return (
      <Sheet
        key="bagian"
        terbuka
        judul="Bagian grup"
        kiri="Grup"
        onTutup={kembaliKeGrup}
      >
        <EditorBagian
          bagian={bagian}
          satuan={satuan}
          ubah={ubahBagian}
          hapus={() => {
            ubah({ bagian: draf.bagian.filter((b) => b.id !== bagian.id) })
            setBagianId(null)
          }}
        />
      </Sheet>
    )
  }

  return (
    <>
      <Sheet
        key="amalan"
        terbuka
        judul={amalan ? 'Ubah amalan' : 'Amalan baru'}
        aksi={pending ? 'Menyimpan' : amalan ? 'Simpan' : 'Tambah'}
        aksiMati={pending}
        onAksi={simpan}
        onTutup={tutup}
      >
        <div className="flex flex-col gap-5 pt-2">
          {pesan ? (
            <p
              role="alert"
              className="sh sticky top-0 z-10 rounded-[var(--radius-kartu)] bg-kartu px-4 py-3 text-merah"
            >
              {pesan}
            </p>
          ) : null}

          <Group>
            <Kolom
              label="Nama"
              nilai={draf.nama}
              ubah={(nama) => ubah({ nama })}
              contoh="Misalnya, dhuha 4 rakaat"
              maks={80}
            />
          </Group>

          <section className="flex flex-col gap-2">
            <h3 className="fn px-4 text-sek">Cara mengisi</h3>
            <Segmented
              label="Cara mengisi"
              nilai={draf.jenis}
              onChange={(jenis) => ubah({ jenis })}
              opsi={[
                { nilai: 'satu', label: 'Sudah' },
                { nilai: 'grup', label: 'Grup' },
                { nilai: 'jumlah', label: 'Jumlah' },
                { nilai: 'pekanan', label: 'Pekan' },
                { nilai: 'bulanan', label: 'Bulan' },
              ]}
            />
            <p className="fn px-4 text-sek">{PENJELASAN_CARA[draf.jenis]}</p>
            {amalan && amalan.jenis !== draf.jenis ? (
              <p className="fn px-4 text-teks">
                Cara mengisi yang baru berlaku mulai hari ini. Isian anggota
                untuk amalan ini hari ini dimulai lagi dari kosong, isian hari
                sebelumnya tetap tersimpan.
              </p>
            ) : null}
          </section>

          {draf.jenis === 'satu' || draf.jenis === 'grup' ? (
            <Group catatan='Ditampilkan sebagai target, misalnya "Sudah, 4 rakaat". Boleh dikosongkan.'>
              <Kolom
                label="Tanda sudah"
                nilai={draf.tanda ?? ''}
                ubah={(tanda) => ubah({ tanda })}
                contoh={
                  draf.jenis === 'grup'
                    ? 'Misalnya, di masjid'
                    : 'Misalnya, 4 rakaat'
                }
                maks={60}
              />
              {draf.jenis === 'grup' ? (
                <Kolom
                  label="Satuan bobot"
                  nilai={draf.satuan ?? ''}
                  ubah={(nilai) => ubah({ satuan: nilai })}
                  contoh="Misalnya, rakaat"
                  maks={20}
                />
              ) : null}
            </Group>
          ) : null}

          {angka ? (
            <Group>
              <Kolom
                label="Target"
                nilai={target}
                ubah={(nilai) => {
                  setPesan('')
                  setTarget(nilai)
                }}
                contoh="Misalnya, 5"
                maks={8}
                angka
              />
              <Kolom
                label="Satuan"
                nilai={draf.satuan ?? ''}
                ubah={(nilai) => ubah({ satuan: nilai })}
                contoh={`Misalnya, ${contohSatuan[angka]}`}
                maks={20}
              />
            </Group>
          ) : null}

          {draf.jenis === 'satu' ? (
            <>
              <EditorPilihan
                pilihan={draf.pilihan}
                ubah={(pilihan) => ubah({ pilihan })}
              />
              <Group>
                <Row
                  judul="Target sepekan"
                  subjudul={
                    draf.targetSepekan
                      ? `Cukup ${draf.targetSepekan} kali sepekan, tidak dihitung harian`
                      : 'Tidak ada, dihitung setiap hari'
                  }
                  kanan={
                    <Stepper
                      label="Target sepekan"
                      nilai={draf.targetSepekan ?? 0}
                      max={7}
                      onChange={(n) => ubah({ targetSepekan: n || null })}
                    />
                  }
                />
              </Group>
            </>
          ) : null}

          {draf.jenis === 'grup' ? (
            <Group
              judul="Bagian"
              catatan="Ketuk bagian untuk mengubah nama, bobot, dan pilihannya."
            >
              {draf.bagian.map((b) => (
                <Row
                  key={b.id}
                  judul={b.nama || 'Tanpa nama'}
                  subjudul={keteranganBagian(b, satuan)}
                  chevron
                  onClick={() => setBagianId(b.id)}
                />
              ))}
              {draf.bagian.length < BATAS_BAGIAN ? (
                <Row
                  judul="Tambah bagian"
                  sorot
                  kiri={<Plus size={22} className="text-tint" aria-hidden />}
                  onClick={() => {
                    const id = idBaru()
                    ubah({
                      bagian: [
                        ...draf.bagian,
                        { id, nama: '', bobot: 1, pilihan: [] },
                      ],
                    })
                    setBagianId(id)
                  }}
                />
              ) : null}
            </Group>
          ) : null}

          <Group judul="Keterangan untuk anggota">
            <textarea
              aria-label="Keterangan untuk anggota"
              value={draf.keterangan}
              onChange={(e) => ubah({ keterangan: e.target.value })}
              maxLength={200}
              rows={2}
              placeholder="Petunjuk singkat, boleh dikosongkan"
              className="bd block w-full resize-none bg-transparent px-4 py-3 text-teks outline-none placeholder:text-ter"
            />
          </Group>

          <Group catatan="Nyalakan untuk amalan yang memang tidak dikerjakan saat berhalangan, misalnya shalat sunnah.">
            <Row
              judul="Gugur saat udzur"
              kanan={
                <Switch
                  label="Gugur saat udzur"
                  aktif={draf.gugurSaatUdzur}
                  onChange={(gugurSaatUdzur) => ubah({ gugurSaatUdzur })}
                />
              }
            />
          </Group>

          {amalan ? (
            <Button
              varian="bahaya"
              disabled={pending}
              onClick={() => setTanya('hapus')}
            >
              Hapus amalan
            </Button>
          ) : null}
        </div>
      </Sheet>

      <AlertDialog
        terbuka={tanya === 'buang'}
        judul="Buang perubahan?"
        pesan="Perubahan yang belum disimpan akan hilang."
        batal="Lanjut ubah"
        aksi="Buang"
        bahaya
        onBatal={() => setTanya(null)}
        onAksi={onTutup}
      />
      <AlertDialog
        terbuka={tanya === 'hapus'}
        judul={`Hapus ${amalan?.nama ?? 'amalan'}?`}
        pesan="Amalan ini hilang dari daftar mulai hari ini. Isian anggota di hari sebelumnya tetap tersimpan."
        aksi="Hapus"
        bahaya
        onBatal={() => setTanya(null)}
        onAksi={() => {
          setTanya(null)
          if (!amalan) return
          jalankan(
            () => hapusAmalan({ halaqahId, amalanId: amalan.id }),
            () => {
              tampilkan('Amalan dihapus')
              onTutup()
            },
          )
        }}
      />
    </>
  )
}
