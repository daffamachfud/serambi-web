export type JenisAkun = 'ikhwan' | 'akhwat'

export type ProfilAkun = {
  nama: string
  jenis: JenisAkun
  noWa: string | null
}

const POLA_NAMA = /^[\p{L}][\p{L} .'-]{0,39}$/u

export function rapikanNama(nilai: string): string {
  return nilai.trim().replace(/\s+/g, ' ')
}

export function namaSah(nilai: string): boolean {
  const nama = rapikanNama(nilai)
  return nama.length >= 2 && nama.length <= 40 && POLA_NAMA.test(nama)
}

export function jenisSah(nilai: string): nilai is JenisAkun {
  return nilai === 'ikhwan' || nilai === 'akhwat'
}

export function rapikanWa(nilai: string): string {
  let angka = nilai.replace(/\D/g, '')
  if (angka.startsWith('62')) {
    angka = `0${angka.slice(2)}`
  }
  return angka
}

export function waSah(nilai: string): boolean {
  if (!nilai.trim()) return true
  return /^08\d{8,12}$/.test(rapikanWa(nilai))
}

export function tampilWa(nilai: string | null): string {
  if (!nilai) return ''
  const angka = rapikanWa(nilai)
  if (angka.length < 8) return angka
  return `${angka.slice(0, 4)} ${angka.slice(4, 8)} ${angka.slice(8)}`.trim()
}

export function profilLengkap(
  profil:
    | (Partial<Omit<ProfilAkun, 'jenis'>> & { jenis?: JenisAkun | null })
    | null
    | undefined,
): profil is ProfilAkun {
  return Boolean(
    profil &&
      typeof profil.nama === 'string' &&
      namaSah(profil.nama) &&
      typeof profil.jenis === 'string' &&
      jenisSah(profil.jenis),
  )
}

export function labelJenis(jenis: JenisAkun): string {
  return jenis === 'ikhwan' ? 'Ikhwan' : 'Akhwat'
}
