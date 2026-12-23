'use client'

import { useState } from 'react'
import { UsersThree } from '@phosphor-icons/react'
import { useTema } from '@/components/tema/TemaProvider'
import { AlertDialog } from '@/components/ui/AlertDialog'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Chip } from '@/components/ui/Chip'
import { EmptyState } from '@/components/ui/EmptyState'
import { Group } from '@/components/ui/Group'
import { KeadaanLayar } from '@/components/ui/KeadaanLayar'
import { NavBar } from '@/components/ui/NavBar'
import { Row } from '@/components/ui/Row'
import { Segmented } from '@/components/ui/Segmented'
import { Sheet } from '@/components/ui/Sheet'
import { Stepper } from '@/components/ui/Stepper'
import { Switch } from '@/components/ui/Switch'
import { useToast } from '@/components/ui/Toast'

export function PratinjauLayar() {
  const { tema, setTema } = useTema()
  const { tampilkan } = useToast()
  const [udzur, setUdzur] = useState(false)
  const [jumlah, setJumlah] = useState(3)
  const [periode, setPeriode] = useState<'hari' | 'pekan' | 'bulan' | 'tahun'>(
    'hari',
  )
  const [chip, setChip] = useState('Sudah')
  const [sheet, setSheet] = useState(false)
  const [alert, setAlert] = useState(false)
  const [keadaan, setKeadaan] = useState<'memuat' | 'isi' | 'kosong' | 'gagal'>(
    'isi',
  )

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-bg pb-10">
      <NavBar
        judul="Pratinjau"
        kembali="Masuk"
        onKembali={() => history.back()}
      />
      <div className="flex flex-col gap-6 px-4 pt-4">
        <p className="co text-sek">
          Komponen dasar Serambi. Ini fondasi tampilan, belum ada login dan data
          halaqah.
        </p>

        <Group judul="Tema" catatan="Mengikuti sistem secara default.">
          <Row
            judul="Gelap"
            kanan={
              <Switch
                label="Tema gelap"
                aktif={tema === 'gelap'}
                onChange={(aktif) => setTema(aktif ? 'gelap' : 'terang')}
              />
            }
          />
        </Group>

        <Segmented
          label="Periode raport"
          nilai={periode}
          onChange={setPeriode}
          opsi={[
            { nilai: 'hari', label: 'Hari' },
            { nilai: 'pekan', label: 'Pekan' },
            { nilai: 'bulan', label: 'Bulan' },
            { nilai: 'tahun', label: 'Tahun' },
          ]}
        />

        <Group judul="Harian">
          <Row
            judul="Sedang udzur"
            subjudul="Misalnya sakit, safar, atau berhalangan"
            kanan={
              <Switch label="Sedang udzur" aktif={udzur} onChange={setUdzur} />
            }
          />
          <Row
            judul="Tilawah"
            subjudul="Jumlah hari ini"
            kanan={
              <Stepper
                label="lembar tilawah"
                nilai={jumlah}
                onChange={setJumlah}
              />
            }
          />
        </Group>

        <div className="flex flex-wrap gap-2">
          {['Sudah', '2 rakaat', 'Tidak melakukan'].map((nama) => (
            <Chip
              key={nama}
              terpilih={chip === nama}
              onClick={() => setChip(nama)}
            >
              {nama}
            </Chip>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <Button onClick={() => tampilkan('Amalan diubah')}>Simpan</Button>
          <Button varian="sekunder" onClick={() => setSheet(true)}>
            Buka lembar
          </Button>
          <Button varian="bahaya" onClick={() => setAlert(true)}>
            Keluar dari halaqah
          </Button>
        </div>

        <Group judul="Anggota">
          <Row
            judul="Hanif Ramadhan"
            subjudul="Murabbi"
            kiri={<Avatar nama="Hanif Ramadhan" />}
            chevron
          />
        </Group>

        <Segmented
          label="Keadaan layar"
          nilai={keadaan}
          onChange={setKeadaan}
          opsi={[
            { nilai: 'isi', label: 'Isi' },
            { nilai: 'memuat', label: 'Muat' },
            { nilai: 'kosong', label: 'Kosong' },
            { nilai: 'gagal', label: 'Gagal' },
          ]}
        />
        <div className="squircle bg-kartu">
          <KeadaanLayar
            keadaan={keadaan}
            kosongJudul="Belum ada halaqah"
            kosongKalimat="Cari halaqah atau buka tautan undangan."
            onCobaLagi={() => setKeadaan('isi')}
          >
            <EmptyState
              ikon={<UsersThree size={32} />}
              judul="Komponen siap"
              kalimat="Layar produk akan memakai kotak, baris, dan tombol yang sama."
            />
          </KeadaanLayar>
        </div>
      </div>

      <Sheet
        terbuka={sheet}
        judul="Contoh amalan"
        onTutup={() => setSheet(false)}
        aksi="Selesai"
        onAksi={() => setSheet(false)}
      >
        <p className="co text-sek">
          Lembar dari bawah. Nanti dipakai untuk contoh amalan dan editor.
        </p>
      </Sheet>

      <AlertDialog
        terbuka={alert}
        judul="Keluar dari halaqah?"
        pesan="Isianmu tetap tersimpan."
        aksi="Keluar"
        bahaya
        onBatal={() => setAlert(false)}
        onAksi={() => {
          setAlert(false)
          tampilkan('Kamu keluar dari halaqah')
        }}
      />
    </main>
  )
}
