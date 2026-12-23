const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const POLA_KODE = /^\d{6}$/

export function rapikanEmail(nilai: string): string {
  return nilai.trim().toLowerCase()
}

export function emailSah(nilai: string): boolean {
  const email = rapikanEmail(nilai)
  return email.length <= 254 && POLA_EMAIL.test(email)
}

export function rapikanKode(nilai: string): string {
  return nilai.replace(/\s/g, '')
}

export function kodeSah(nilai: string): boolean {
  return POLA_KODE.test(rapikanKode(nilai))
}
