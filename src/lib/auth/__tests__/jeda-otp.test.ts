import { describe, expect, it } from 'vitest'
import { JEDA_KIRIM_ULANG, sisaDariPesanAuth, sisaJeda } from '../jeda-otp'

describe('jeda kirim ulang OTP', () => {
  it('menahan email yang sama selama 60 detik', () => {
    expect(JEDA_KIRIM_ULANG).toBe(60)
    expect(sisaJeda(1_000, 1_000)).toBe(60)
    expect(sisaJeda(1_000, 31_000)).toBe(30)
    expect(sisaJeda(1_000, 61_000)).toBe(0)
    expect(sisaJeda(undefined, 1_000)).toBe(0)
  })

  it('membaca sisa waktu dari penolakan Auth', () => {
    expect(
      sisaDariPesanAuth(
        'For security purposes, you can only request this after 47 seconds.',
      ),
    ).toBe(47)
    expect(sisaDariPesanAuth('Email rate limit exceeded')).toBeNull()
  })
})
