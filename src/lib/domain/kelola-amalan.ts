import type { Untuk } from './halaqah'
import { formatAngka } from './hari-ini'
import { namaBulan, type GeserBulan } from './hijriah'
import type {
  Amalan,
  AmalanContoh,
  Bagian,
  DaftarAmalan,
  DaftarContoh,
  JenisAmalan,
  Pilihan,
} from './types'

export type DrafAmalan = {
  nama: string
  jenis: JenisAmalan
  tanda: string | null
  keterangan: string
  gugurSaatUdzur: boolean
  targetSepekan: number | null
  target: number | null
  satuan: string | null
  pilihan: Pilihan[]
  bagian: Bagian[]
}

export type DaftarKelola = DaftarAmalan & { amalan: Amalan[] }

export type DataKelola = {
  id: string
  nama: string
  untuk: Untuk
  lat: number
  lng: number
  zonaWaktu: string
  geserBulan: GeserBulan
  daftar: DaftarKelola[]
}

export type KelompokContoh = { nama: string; amalan: AmalanContoh[] }

export const BATAS_PILIHAN = 12
export const BATAS_BAGIAN = 20
export const BATAS_BOBOT = 20

export const OPSI_NILAI = [
  { nilai: '0.25', label: 'Sebagian, 25%' },
  { nilai: '0.33', label: 'Sebagian, 33%' },
  { nilai: '0.5', label: 'Sebagian, 50%' },
  { nilai: '0.75', label: 'Sebagian, 75%' },
  { nilai: '1', label: 'Dihitung penuh' },
  { nilai: 'plus', label: 'Lebih, catatan plus' },
] as const

export const PENJELASAN_CARA: Record<JenisAmalan, string> = {
  satu: 'Anggota menandai sudah atau belum. Pilihan lain kamu tulis sendiri, misalnya 2 rakaat atau sesudah syuruq.',
  grup: 'Beberapa bagian dalam satu amalan, misalnya rawatib per waktu. Tiap bagian bisa punya pilihan sendiri.',
  jumlah:
    'Angka harian dibandingkan target, misalnya lembar tilawah. Lebih dari target dicatat sebagai plus.',
  pekanan: 'Dihitung sepekan, misalnya puasa sunnah.',
  bulanan: "Dihitung sebulan Hijriah, misalnya khatam Al-Qur'an.",
}

export function drafKosong(): DrafAmalan {
  return {
    nama: '',
    jenis: 'satu',
    tanda: null,
    keterangan: '',
    gugurSaatUdzur: false,
    targetSepekan: null,
    target: null,
    satuan: null,
    pilihan: [],
    bagian: [],
  }
}

export function drafDari(a: Amalan | AmalanContoh): DrafAmalan {
  return structuredClone({
    nama: a.nama,
    jenis: a.jenis,
    tanda: a.tanda ?? null,
    keterangan: a.keterangan ?? '',
    gugurSaatUdzur: a.gugurSaatUdzur,
    targetSepekan: a.targetSepekan ?? null,
    target: a.target ?? null,
    satuan: a.satuan ?? null,
    pilihan: a.pilihan ?? [],
    bagian: a.bagian ?? [],
  })
}

const rapi = (teks: string | null) => teks?.trim() || null

const rapikanPilihan = (pilihan: Pilihan[]) =>
  pilihan
    .map((p) => ({ id: p.id, nama: p.nama.trim(), nilai: p.nilai }))
    .filter((p) => p.nama)

// Buang isian yang tidak dipakai oleh cara mengisi yang dipilih.
export function rapikanDraf(d: DrafAmalan): DrafAmalan {
  const satu = d.jenis === 'satu'
  const grup = d.jenis === 'grup'
  return {
    nama: d.nama.trim(),
    jenis: d.jenis,
    tanda: satu || grup ? rapi(d.tanda) : null,
    keterangan: d.keterangan.trim(),
    gugurSaatUdzur: d.gugurSaatUdzur,
    targetSepekan: satu && d.targetSepekan ? d.targetSepekan : null,
    target: satu || grup ? null : d.target,
    satuan: satu ? null : rapi(d.satuan),
    pilihan: satu ? rapikanPilihan(d.pilihan) : [],
    bagian: grup
      ? d.bagian.map((b) => ({
          id: b.id,
          nama: b.nama.trim(),
          bobot: b.bobot,
          pilihan: rapikanPilihan(b.pilihan),
        }))
      : [],
  }
}

const adaKembar = (nilai: string[]) => new Set(nilai).size !== nilai.length

export function galatDraf(d: DrafAmalan): string | null {
  if (d.nama.length < 2 || d.nama.length > 80) {
    return 'Nama amalan harus 2 sampai 80 karakter'
  }
  if (d.jenis === 'grup') {
    if (d.bagian.length === 0) return 'Grup perlu paling sedikit satu bagian'
    if (d.bagian.some((b) => !b.nama)) return 'Isi nama semua bagian dulu'
    if (adaKembar(d.bagian.map((b) => b.nama.toLowerCase()))) {
      return 'Nama bagian tidak boleh sama'
    }
  }
  const semuaPilihan = [d.pilihan, ...d.bagian.map((b) => b.pilihan)]
  if (semuaPilihan.some((p) => adaKembar(p.map((x) => x.nama.toLowerCase())))) {
    return 'Nama pilihan tidak boleh sama'
  }
  if (d.jenis === 'jumlah' || d.jenis === 'pekanan' || d.jenis === 'bulanan') {
    if (!d.target || d.target <= 0) return 'Isi target lebih dari 0'
    if (!d.satuan) return 'Isi satuan target, misalnya lembar'
  }
  return null
}

export function bacaAngka(teks: string): number | null {
  const bersih = teks.trim().replace(',', '.')
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(bersih)) return null
  return Number(bersih)
}

export function teksCara(
  a: Pick<DrafAmalan, 'jenis' | 'gugurSaatUdzur'> &
    Partial<
      Pick<
        DrafAmalan,
        'tanda' | 'target' | 'targetSepekan' | 'satuan' | 'pilihan' | 'bagian'
      >
    >,
): string {
  const target = `Target ${formatAngka(a.target ?? 0)} ${a.satuan ?? ''}`.trim()
  const jumlahPilihan = a.pilihan?.length ?? 0
  const cara: Record<JenisAmalan, string> = {
    satu: [
      a.tanda ? `Sudah, ${a.tanda}` : 'Sudah atau tidak',
      jumlahPilihan ? `${jumlahPilihan} pilihan lain` : '',
    ]
      .filter(Boolean)
      .join(', '),
    grup: `Grup ${a.bagian?.length ?? 0} bagian`,
    jumlah: `${target} per hari`,
    pekanan: `${target} per pekan`,
    bulanan: `${target} per bulan`,
  }
  return [
    cara[a.jenis],
    a.targetSepekan ? `${a.targetSepekan} kali sepekan` : '',
    a.gugurSaatUdzur ? 'gugur saat udzur' : '',
  ]
    .filter(Boolean)
    .join(', ')
}

export function namaDaftarMusiman(bulan: number): string {
  return bulan === 8 ? 'Pemanasan Ramadhan' : namaBulan(bulan)
}

export function labelDaftar(d: Pick<DaftarAmalan, 'nama' | 'bulanHijriah'>) {
  return d.bulanHijriah === null ? d.nama : d.nama.replace(/ Ramadhan$/, '')
}

const kunciNama = (nama: string) => nama.trim().toLowerCase()

export function sudahAda(amalan: { nama: string }[], nama: string): boolean {
  return amalan.some((a) => kunciNama(a.nama) === kunciNama(nama))
}

// Amalan yang sama hanya muncul sekali, di kelompok pertama yang memuatnya.
export function kelompokContoh(
  daftar: DaftarContoh[],
  tambahan: AmalanContoh[],
): KelompokContoh[] {
  const terlihat = new Set<string>()
  return [...daftar, { nama: 'Tambahan', amalan: tambahan }]
    .map((k) => ({
      nama: k.nama,
      amalan: k.amalan.filter((a) => {
        const kunci = kunciNama(a.nama)
        if (terlihat.has(kunci)) return false
        terlihat.add(kunci)
        return true
      }),
    }))
    .filter((k) => k.amalan.length > 0)
}

export function pindah<T>(daftar: T[], dari: number, ke: number): T[] {
  if (dari < 0 || ke < 0 || dari >= daftar.length || ke >= daftar.length) {
    return daftar
  }
  const hasil = [...daftar]
  const [item] = hasil.splice(dari, 1)
  hasil.splice(ke, 0, item as T)
  return hasil
}
