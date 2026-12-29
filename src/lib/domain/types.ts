export type NilaiPilihan = number | 'plus'

export type Pilihan = {
  id: string
  nama: string
  nilai: NilaiPilihan
}

export type Bagian = {
  id: string
  nama: string
  bobot: number
  pilihan: Pilihan[]
}

export type JenisAmalan = 'satu' | 'grup' | 'jumlah' | 'pekanan' | 'bulanan'

export type AmalanContoh = {
  nama: string
  jenis: JenisAmalan
  tanda?: string
  keterangan?: string
  gugurSaatUdzur: boolean
  targetSepekan?: number
  target?: number
  satuan?: string | null
  pilihan?: Pilihan[]
  bagian?: Bagian[]
}

export type DaftarContoh = {
  nama: string
  bulanHijriah: number | null
  amalan: AmalanContoh[]
}

export type KodeSatu = 'ok' | 'x' | { p: string }

export type KodeGrup = Record<string, KodeSatu>

export type KodeIsian = KodeSatu | number | KodeGrup

export type StatusIsian = 'penuh' | 'sebagian' | 'tidak'

export type MasaBerlaku = {
  // Hari amalan pertama yang memakai baris ini. Kosong berarti sejak awal.
  mulai?: string | null
  // Hari amalan pertama yang tidak lagi memakainya. Kosong berarti masih dipakai.
  selesai?: string | null
}

export type Amalan = MasaBerlaku & {
  id: string
  nama: string
  jenis: JenisAmalan
  tanda?: string | null
  keterangan?: string
  gugurSaatUdzur: boolean
  targetSepekan?: number | null
  target?: number | null
  satuan?: string | null
  pilihan: Pilihan[]
  bagian: Bagian[]
  aktif: boolean
}

export type DaftarAmalan = MasaBerlaku & {
  id: string
  nama: string
  bulanHijriah: number | null
  urutan: number
}

export type TanggalHijriah = {
  tahun: number
  bulan: number
  tanggal: number
}
