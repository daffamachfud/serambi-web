'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Check, Plus } from '@phosphor-icons/react'
import { Button } from '@/components/ui/Button'
import { Group } from '@/components/ui/Group'
import { Row } from '@/components/ui/Row'
import { Segmented } from '@/components/ui/Segmented'
import { Sheet } from '@/components/ui/Sheet'
import { Switch } from '@/components/ui/Switch'
import { kotaHalaqah, pilihanUntuk, type Untuk } from '@/lib/domain/halaqah'
import type { JenisAkun } from '@/lib/domain/profil'
import { buatHalaqah } from '@/server/actions/halaqah'

type Props = {
  jenis: JenisAkun
  sumber: { id: string; nama: string }[]
  awalTerbuka?: boolean
}

const kelasKolom =
  'min-w-0 flex-1 bg-transparent text-right bd text-teks outline-none placeholder:text-ter'

function Kolom({
  label,
  nilai,
  ubah,
  contoh,
  maks,
  wajib,
}: {
  label: string
  nilai: string
  ubah: (nilai: string) => void
  contoh?: string
  maks: number
  wajib?: boolean
}) {
  return (
    <label className="flex min-h-[52px] items-center gap-3 border-b border-garis px-4 py-2 last:border-b-0">
      <span className="bd shrink-0">{label}</span>
      <input
        className={kelasKolom}
        value={nilai}
        onChange={(e) => ubah(e.target.value)}
        placeholder={contoh}
        maxLength={maks}
        required={wajib}
        minLength={wajib ? 2 : undefined}
      />
    </label>
  )
}

function Pilihan({
  judul,
  subjudul,
  aktif,
  pilih,
}: {
  judul: string
  subjudul?: string
  aktif: boolean
  pilih: () => void
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={aktif}
      onClick={pilih}
      className="flex min-h-[var(--sentuh)] w-full items-center gap-3 border-b border-garis px-4 py-2 text-left last:border-b-0"
    >
      <span className="min-w-0 flex-1">
        <span className="bd block">{judul}</span>
        {subjudul ? (
          <span className="fn block text-sek">{subjudul}</span>
        ) : null}
      </span>
      {aktif ? <Check size={20} className="text-tint" aria-hidden /> : null}
    </button>
  )
}

export function BuatHalaqah({ jenis, sumber, awalTerbuka = false }: Props) {
  const router = useRouter()
  const [terbuka, setTerbuka] = useState(awalTerbuka)
  const [nama, setNama] = useState('')
  const [untuk, setUntuk] = useState<Untuk>(jenis)
  const [tampil, setTampil] = useState<'tertutup' | 'tersembunyi'>('tertutup')
  const [awal, setAwal] = useState('contoh')
  const [sebutan, setSebutan] = useState(
    jenis === 'akhwat' ? 'Murabbiyah' : 'Murabbi',
  )
  const [ikutMengisi, setIkutMengisi] = useState(false)
  const [kota, setKota] = useState('bandung')
  const [lokasi, setLokasi] = useState('')
  const [jadwal, setJadwal] = useState('')
  const [tempat, setTempat] = useState('')
  const [pesan, setPesan] = useState('')
  const [pending, mulai] = useTransition()

  function tutup() {
    if (pending) return
    setTerbuka(false)
    setPesan('')
    if (awalTerbuka) router.replace('/halaqah', { scroll: false })
  }

  function kirim(e?: FormEvent) {
    e?.preventDefault()
    if (pending) return
    if (nama.trim().length < 2) {
      setPesan('Nama halaqah harus 2 sampai 80 karakter')
      return
    }
    setPesan('')
    mulai(async () => {
      try {
        const hasil = await buatHalaqah({
          nama,
          untuk,
          tampil,
          awal: awal as 'contoh' | 'kosong' | `salin:${string}`,
          ikutMengisi,
          sebutan,
          kota,
          lokasi,
          jadwal,
          tempat,
        })
        if (!hasil.ok) {
          setPesan(hasil.pesan)
          return
        }
        setTerbuka(false)
        router.push(hasil.id ? `/halaqah/${hasil.id}` : '/halaqah')
        router.refresh()
      } catch {
        setPesan('Halaqah belum tersimpan. Coba lagi.')
      }
    })
  }

  const pemimpin = untuk === 'akhwat' ? 'Murabbiyah' : 'Murabbi'

  return (
    <>
      <Group catatan="Kamu otomatis jadi host halaqah yang kamu buka.">
        <Row
          judul="Buka halaqah baru"
          sorot
          kiri={<Plus size={24} className="text-tint" aria-hidden />}
          onClick={() => setTerbuka(true)}
        />
      </Group>
      <Sheet terbuka={terbuka} judul="Halaqah baru" onTutup={tutup}>
        <form onSubmit={kirim} className="flex flex-col gap-5 pt-2">
          <Group>
            <Kolom
              label="Nama"
              nilai={nama}
              ubah={setNama}
              contoh="Misalnya, Al-Fajr"
              maks={80}
              wajib
            />
          </Group>

          <div className="flex flex-col gap-2">
            <h3 className="fn px-4 text-sek">Untuk</h3>
            <Segmented
              label="Untuk"
              nilai={untuk}
              onChange={(nilai) => {
                setUntuk(nilai)
                if (sebutan === 'Murabbi' || sebutan === 'Murabbiyah') {
                  setSebutan(nilai === 'akhwat' ? 'Murabbiyah' : 'Murabbi')
                }
              }}
              opsi={pilihanUntuk(jenis).map((nilai) => ({
                nilai,
                label:
                  nilai === 'ikhwan'
                    ? 'Ikhwan'
                    : nilai === 'akhwat'
                      ? 'Akhwat'
                      : 'Campur',
              }))}
            />
          </div>

          <Group catatan="Halaqah langsung aktif setelah dibuka.">
            <div role="radiogroup" aria-label="Tampil">
              <Pilihan
                judul="Tertutup"
                subjudul="Bisa dicari, isi hanya untuk anggota"
                aktif={tampil === 'tertutup'}
                pilih={() => setTampil('tertutup')}
              />
              <Pilihan
                judul="Tersembunyi"
                subjudul="Hanya lewat tautan"
                aktif={tampil === 'tersembunyi'}
                pilih={() => setTampil('tersembunyi')}
              />
            </div>
          </Group>

          <Group
            judul="Lokasi dan pertemuan"
            catatan="Kota dipakai untuk menghitung waktu maghrib. Isian lain di bagian ini boleh dikosongkan."
          >
            <label className="flex min-h-[52px] items-center gap-3 border-b border-garis px-4 py-2">
              <span className="bd shrink-0">Kota</span>
              <select
                value={kota}
                onChange={(e) => setKota(e.target.value)}
                className={`${kelasKolom} bg-kartu`}
              >
                {kotaHalaqah.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama}
                  </option>
                ))}
              </select>
            </label>
            <Kolom
              label="Daerah"
              nilai={lokasi}
              ubah={setLokasi}
              contoh="Misalnya, Antapani"
              maks={90}
            />
            <Kolom
              label="Jadwal"
              nilai={jadwal}
              ubah={setJadwal}
              contoh="Misalnya, Rabu 19.30"
              maks={80}
            />
            <Kolom
              label="Tempat"
              nilai={tempat}
              ubah={setTempat}
              contoh="Masjid atau rumah"
              maks={120}
            />
          </Group>

          <Group
            judul="Daftar amalan awal"
            catatan="Mengubah daftar amalan di sini tidak memengaruhi halaqah lain."
          >
            <div role="radiogroup" aria-label="Daftar amalan awal">
              <Pilihan
                judul="Pakai contoh Serambi"
                subjudul="Harian, Pemanasan Ramadhan, dan Ramadhan"
                aktif={awal === 'contoh'}
                pilih={() => setAwal('contoh')}
              />
              {sumber.map((h) => (
                <Pilihan
                  key={h.id}
                  judul={`Salin dari ${h.nama}`}
                  aktif={awal === `salin:${h.id}`}
                  pilih={() => setAwal(`salin:${h.id}`)}
                />
              ))}
              <Pilihan
                judul="Mulai kosong"
                subjudul="Susun sendiri dari nol"
                aktif={awal === 'kosong'}
                pilih={() => setAwal('kosong')}
              />
            </div>
          </Group>

          <Group judul="Sebutan untukmu">
            <div role="radiogroup" aria-label="Sebutan untukmu">
              {[
                [
                  pemimpin,
                  'Memantau dan mengatur, biasanya tidak ikut mengisi',
                ],
                [
                  'PJ',
                  'Penanggung jawab halaqah, ikut mengisi seperti anggota',
                ],
                ['Koordinator', 'Untuk grup yang dikelola teman sebaya'],
                ['Pendamping', 'Untuk mentoring kampus atau sekolah'],
                ['Host', 'Sebutan netral'],
              ].map(([nilai, keterangan]) => (
                <Pilihan
                  key={nilai}
                  judul={nilai ?? 'Host'}
                  subjudul={keterangan}
                  aktif={sebutan === nilai}
                  pilih={() => {
                    setSebutan(nilai ?? 'Host')
                    setIkutMengisi(nilai !== pemimpin)
                  }}
                />
              ))}
            </div>
          </Group>

          <Group catatan="Kalau ikut mengisi, isianmu masuk rekap seperti anggota.">
            <Row
              judul="Kamu ikut mengisi"
              kanan={
                <Switch
                  aktif={ikutMengisi}
                  onChange={setIkutMengisi}
                  label="Kamu ikut mengisi"
                />
              }
            />
          </Group>

          {pesan ? (
            <p role="alert" className="sh px-1 text-merah">
              {pesan}
            </p>
          ) : null}
          <Button type="submit" disabled={pending}>
            {pending ? 'Membuka halaqah' : 'Buka halaqah'}
          </Button>
        </form>
      </Sheet>
    </>
  )
}
