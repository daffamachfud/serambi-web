'use client'

import { useOptimistic, useState } from 'react'
import { AlertDialog } from '@/components/ui/AlertDialog'
import { Group } from '@/components/ui/Group'
import { kelasKolom, Kolom } from '@/components/ui/Kolom'
import { Pilihan } from '@/components/ui/Pilihan'
import { Row } from '@/components/ui/Row'
import { Segmented } from '@/components/ui/Segmented'
import { Sheet } from '@/components/ui/Sheet'
import { Switch } from '@/components/ui/Switch'
import { useToast } from '@/components/ui/Toast'
import { kotaHalaqah, pilihanUntuk, type Untuk } from '@/lib/domain/halaqah'
import {
  daftarBulan,
  hijriah,
  labelHijriah,
  namaBulan,
  type AwalBulan,
} from '@/lib/domain/hijriah'
import {
  ACUAN,
  namaAcuan,
  OPSI_ACUAN,
  opsiSebutan,
  pisahLokasi,
  sebutanPemimpin,
  tanggalLengkap,
  type DataPengaturan,
} from '@/lib/domain/pengaturan'
import type { JenisAkun } from '@/lib/domain/profil'
import { tambahHari } from '@/lib/domain/waktu'
import {
  aturHalaqah,
  aturPeranSaya,
  aturProfilHalaqah,
} from '@/server/actions/halaqah'
import { useAksi } from './useAksi'

const OPSI_AWAL = [
  { geser: -1, keterangan: '1 hari lebih awal dari kalender' },
  { geser: 0, keterangan: 'Sesuai kalender' },
  { geser: 1, keterangan: '1 hari lebih lambat dari kalender' },
] as const

const NAMA_UNTUK: Record<Untuk, string> = {
  ikhwan: 'Ikhwan',
  akhwat: 'Akhwat',
  campur: 'Campur',
}

function Galat({ pesan }: { pesan: string }) {
  return pesan ? (
    <p role="alert" className="sh px-4 text-merah">
      {pesan}
    </p>
  ) : null
}

function LembarProfil({
  data,
  onTutup,
}: {
  data: DataPengaturan
  onTutup: () => void
}) {
  const { tampilkan } = useToast()
  const { pending, pesan, setPesan, jalankan } = useAksi()
  const [awal] = useState(() => pisahLokasi(data.lokasi))
  const [nama, setNama] = useState(data.nama)
  const [kota, setKota] = useState(awal.kota)
  const [daerah, setDaerah] = useState(awal.daerah)
  const [jadwal, setJadwal] = useState(data.jadwal)
  const [tempat, setTempat] = useState(data.tempat)

  function simpan() {
    if (nama.trim().length < 2) {
      setPesan('Nama halaqah harus 2 sampai 80 karakter')
      return
    }
    jalankan(
      () =>
        aturProfilHalaqah({
          id: data.id,
          nama,
          kota,
          gantiKota: kota !== awal.kota,
          lokasi: daerah,
          jadwal,
          tempat,
        }),
      () => {
        tampilkan('Pengaturan disimpan')
        onTutup()
      },
    )
  }

  return (
    <Sheet
      terbuka
      judul="Nama dan pertemuan"
      aksi={pending ? 'Menyimpan' : 'Simpan'}
      aksiMati={pending}
      onAksi={simpan}
      onTutup={onTutup}
    >
      <form
        className="flex flex-col gap-5 pt-2"
        onSubmit={(e) => {
          e.preventDefault()
          simpan()
        }}
      >
        <Galat pesan={pesan} />
        <Group>
          <Kolom label="Nama" nilai={nama} ubah={setNama} maks={80} wajib />
        </Group>
        <Group
          judul="Lokasi dan pertemuan"
          catatan="Kota menentukan waktu maghrib, saat hari amalan berganti."
        >
          <label className="flex min-h-[52px] items-center gap-3 border-b border-garis px-4 py-2">
            <span className="bd shrink-0">Kota</span>
            <select
              value={kota}
              onChange={(e) => setKota(e.target.value)}
              className={`${kelasKolom} bg-kartu`}
            >
              {awal.kota ? null : <option value="">Belum dipilih</option>}
              {kotaHalaqah.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama}
                </option>
              ))}
            </select>
          </label>
          <Kolom
            label="Daerah"
            nilai={daerah}
            ubah={setDaerah}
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
        <button type="submit" className="hidden" aria-hidden tabIndex={-1} />
      </form>
    </Sheet>
  )
}

type Props = {
  data: DataPengaturan
  jenis: JenisAkun
  hari: string
  maghrib: string
}

export function PengaturanHalaqah({ data, jenis, hari, maghrib }: Props) {
  const { tampilkan } = useToast()
  const { pending, pesan, jalankan } = useAksi({ antre: true })
  const [lembar, setLembar] = useState<'profil' | 'acuan' | 'sebutan' | null>(
    null,
  )
  const [bulan, setBulan] = useState<AwalBulan | null>(null)
  const [tanya, setTanya] = useState<{ kunci: string; geser: number } | null>(
    null,
  )
  // Pilihan langsung terlihat sambil disimpan, lalu kembali kalau ditolak.
  const [d, tampil] = useOptimistic(
    data,
    (lama, ubah: Partial<DataPengaturan>) => ({ ...lama, ...ubah }),
  )

  const tutup = () => setLembar(null)
  const selesai = () => tampilkan('Pengaturan disimpan')

  function atur(ubah: Parameters<typeof aturHalaqah>[1]) {
    jalankan(() => {
      tampil(ubah)
      return aturHalaqah(d.id, ubah)
    }, selesai)
  }

  function aturPeran(ubah: { sebutan?: string; ikutMengisi?: boolean }) {
    jalankan(() => {
      tampil(ubah)
      return aturPeranSaya(d.id, ubah)
    }, selesai)
  }

  function simpanAwal(awalBulan: { kunci: string; geser: number }) {
    jalankan(() => {
      tampil({ geserBulan: setelah(awalBulan) })
      return aturHalaqah(d.id, { awalBulan })
    }, selesai)
  }

  const kini = hijriah(hari, d)
  const daftar = daftarBulan(hari, d.geserBulan, 4)
  const janggal = daftar.find((b) => b.panjang < 29 || b.panjang > 30)
  const setelah = (u: { kunci: string; geser: number }) => ({
    ...d.geserBulan,
    [u.kunci]: u.geser,
  })
  const nanti = tanya ? hijriah(hari, { geserBulan: setelah(tanya) }) : kini
  const sebutan = d.sebutan || 'Host'
  const daftarSebutan = opsiSebutan(sebutanPemimpin(d.untuk, jenis))
  if (!daftarSebutan.some((s) => s.nama === sebutan)) {
    daftarSebutan.unshift({
      nama: sebutan,
      keterangan: 'Sebutanmu sekarang',
      ikutMengisi: d.ikutMengisi,
    })
  }

  return (
    <div className="flex flex-col gap-6 px-4 pt-3 pb-6" aria-busy={pending}>
      <Galat pesan={pesan} />

      <Group>
        <Row
          judul="Nama dan pertemuan"
          subjudul={[d.nama, d.lokasi, d.jadwal].filter(Boolean).join(', ')}
          chevron
          onClick={() => setLembar('profil')}
        />
      </Group>

      <section className="flex flex-col gap-2">
        <h2 className="fn px-4 text-sek">Kalender</h2>
        <Group>
          <Row
            judul="Acuan"
            nilai={namaAcuan(d.acuan)}
            chevron
            onClick={() => setLembar('acuan')}
          />
          <Row judul="Hari ini" nilai={labelHijriah(kini)} />
          <Row judul="Hari berganti" nilai={`Maghrib, ${maghrib}`} />
        </Group>
      </section>

      <section className="flex flex-col gap-2">
        <Group
          judul="Tanggal 1"
          catatan="Ubah kalau sidang isbat menetapkan hari yang berbeda. Hanya bulan itu yang berubah, dan semua anggota ikut tanggal yang sama."
        >
          {daftar.map((b) => (
            <Row
              key={b.kunci}
              judul={`${namaBulan(b.bulan)} ${b.tahun}`}
              subjudul={b.mulai === b.acuan ? undefined : 'Disesuaikan'}
              nilai={tanggalLengkap(b.mulai)}
              chevron
              onClick={() => setBulan(b)}
            />
          ))}
        </Group>
        {janggal ? (
          <p role="status" className="fn px-4 text-merah">
            {namaBulan(janggal.bulan)} jadi {janggal.panjang} hari. Sebulan
            biasanya 29 atau 30 hari, jadi periksa juga tanggal 1 bulan sebelum
            atau sesudahnya.
          </p>
        ) : null}
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="fn px-4 text-sek">Boleh isi mundur</h2>
        <Segmented
          label="Boleh isi mundur"
          nilai={String(d.bolehMundur)}
          onChange={(n) => {
            if (Number(n) !== d.bolehMundur) atur({ bolehMundur: Number(n) })
          }}
          opsi={[
            { nilai: '0', label: 'Tidak' },
            { nilai: '1', label: '1 hari' },
            { nilai: '2', label: '2 hari' },
            { nilai: '3', label: '3 hari' },
          ]}
        />
        <p className="fn px-4 text-sek">
          {d.bolehMundur === 0
            ? 'Anggota hanya bisa mengisi hari yang sedang berjalan.'
            : `Anggota masih bisa mengisi sampai ${d.bolehMundur} hari ke belakang. Hari sebelum itu terkunci.`}
        </p>
      </section>

      <Group judul="Tampil">
        <div role="radiogroup" aria-label="Tampil">
          {data.tampil === 'publik' ? (
            <Pilihan
              judul="Publik"
              subjudul="Bisa dicari semua orang"
              aktif={d.tampil === 'publik'}
              pilih={() => d.tampil !== 'publik' && atur({ tampil: 'publik' })}
            />
          ) : null}
          <Pilihan
            judul="Tertutup"
            subjudul="Bisa dicari, isi hanya untuk anggota"
            aktif={d.tampil === 'tertutup'}
            pilih={() =>
              d.tampil !== 'tertutup' && atur({ tampil: 'tertutup' })
            }
          />
          <Pilihan
            judul="Tersembunyi"
            subjudul="Hanya lewat tautan"
            aktif={d.tampil === 'tersembunyi'}
            pilih={() =>
              d.tampil !== 'tersembunyi' && atur({ tampil: 'tersembunyi' })
            }
          />
        </div>
      </Group>

      <section className="flex flex-col gap-2">
        <h2 className="fn px-4 text-sek">Untuk</h2>
        <Segmented
          label="Untuk"
          nilai={d.untuk}
          onChange={(untuk) => {
            if (untuk !== d.untuk) atur({ untuk })
          }}
          opsi={pilihanUntuk(jenis).map((nilai) => ({
            nilai,
            label: NAMA_UNTUK[nilai],
          }))}
        />
        <p className="fn px-4 text-sek">
          Hanya host yang melihat pilihan ini. Daftar amalan tidak ikut berubah.
        </p>
      </section>

      <Group
        judul="Kamu di halaqah ini"
        catatan={
          d.ikutMengisi
            ? 'Isianmu masuk rekap seperti anggota.'
            : 'Kamu tidak masuk rekap. Isianmu yang sudah ada tetap tersimpan.'
        }
      >
        <Row
          judul="Sebutanmu"
          nilai={sebutan}
          chevron
          onClick={() => setLembar('sebutan')}
        />
        <Row
          judul="Ikut mengisi yaumiyyah"
          kanan={
            <Switch
              aktif={d.ikutMengisi}
              onChange={(ikutMengisi) => aturPeran({ ikutMengisi })}
              label="Ikut mengisi yaumiyyah"
            />
          }
        />
      </Group>

      {lembar === 'profil' ? (
        <LembarProfil data={data} onTutup={tutup} />
      ) : null}
      <Sheet
        terbuka={lembar === 'acuan'}
        judul="Acuan kalender"
        onTutup={tutup}
      >
        <div className="pt-2">
          <Group catatan="Ketiganya memakai perhitungan yang sama di Serambi. Kalau tanggalnya berbeda, ubah tanggal 1 bulan itu.">
            <div role="radiogroup" aria-label="Acuan kalender">
              {ACUAN.map((acuan) => (
                <Pilihan
                  key={acuan}
                  judul={OPSI_ACUAN[acuan].nama}
                  subjudul={OPSI_ACUAN[acuan].keterangan}
                  aktif={d.acuan === acuan}
                  pilih={() => {
                    if (acuan !== d.acuan) atur({ acuan })
                    tutup()
                  }}
                />
              ))}
            </div>
          </Group>
        </div>
      </Sheet>
      <Sheet terbuka={lembar === 'sebutan'} judul="Sebutanmu" onTutup={tutup}>
        <div className="pt-2">
          <Group catatan="Anggota melihat sebutan ini di halaqah dan di layar Hari ini.">
            <div role="radiogroup" aria-label="Sebutanmu">
              {daftarSebutan.map((s) => (
                <Pilihan
                  key={s.nama}
                  judul={s.nama}
                  subjudul={s.keterangan}
                  aktif={sebutan === s.nama}
                  pilih={() => {
                    if (s.nama !== sebutan) aturPeran({ sebutan: s.nama })
                    tutup()
                  }}
                />
              ))}
            </div>
          </Group>
        </div>
      </Sheet>

      <Sheet
        terbuka={bulan !== null}
        judul={bulan ? `1 ${namaBulan(bulan.bulan)} ${bulan.tahun}` : ''}
        onTutup={() => setBulan(null)}
      >
        {bulan ? (
          <div className="pt-2">
            <Group>
              <div role="radiogroup" aria-label="Tanggal 1">
                {OPSI_AWAL.map((o) => {
                  const mulai = tambahHari(bulan.acuan, o.geser)
                  return (
                    <Pilihan
                      key={o.geser}
                      judul={tanggalLengkap(mulai)}
                      subjudul={o.keterangan}
                      aktif={mulai === bulan.mulai}
                      pilih={() => {
                        setBulan(null)
                        if (mulai === bulan.mulai) return
                        const ubah = { kunci: bulan.kunci, geser: o.geser }
                        const h = hijriah(hari, { geserBulan: setelah(ubah) })
                        // Tanya dulu hanya kalau tanggal hari ini ikut berubah.
                        if (labelHijriah(h) === labelHijriah(kini)) {
                          simpanAwal(ubah)
                        } else {
                          setTanya(ubah)
                        }
                      }}
                    />
                  )
                })}
              </div>
            </Group>
          </div>
        ) : null}
      </Sheet>

      <AlertDialog
        terbuka={tanya !== null}
        judul="Ubah tanggal hari ini?"
        pesan={`Hari ini menjadi ${labelHijriah(nanti)} untuk semua anggota.${
          nanti.bulan !== kini.bulan
            ? ' Bulannya berganti, jadi daftar amalan hari ini bisa ikut berganti.'
            : ''
        } Isian anggota tetap tersimpan.`}
        aksi="Ubah"
        onBatal={() => setTanya(null)}
        onAksi={() => {
          const ubah = tanya
          setTanya(null)
          if (ubah) simpanAwal(ubah)
        }}
      />
    </div>
  )
}
