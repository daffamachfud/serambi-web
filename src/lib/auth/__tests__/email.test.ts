import { describe, expect, it } from 'vitest'
import { emailSah, kodeSah, rapikanEmail, rapikanKode } from '../email'

describe('email masuk', () => {
  it('merapikan dan menerima email yang sah', () => {
    expect(rapikanEmail('  Haizum@Contoh.COM ')).toBe('haizum@contoh.com')
    expect(emailSah('  Haizum@Contoh.COM ')).toBe(true)
  })

  it('menolak email yang belum lengkap', () => {
    expect(emailSah('haizum')).toBe(false)
    expect(emailSah('haizum@')).toBe(false)
  })

  it('menerima kode 6 angka', () => {
    expect(rapikanKode('12 34 56')).toBe('123456')
    expect(kodeSah('123456')).toBe(true)
    expect(kodeSah('12345')).toBe(false)
  })
})
