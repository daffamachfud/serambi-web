import { randomUUID } from 'node:crypto'
import { readFile, unlink } from 'node:fs/promises'
import { expect, type Page } from '@playwright/test'

export async function masuk(page: Page, nama = 'Raka') {
  const email = `hari-${randomUUID()}@contoh.com`
  await page.goto('/masuk')
  await page.getByRole('button', { name: 'Masuk dengan email' }).click()
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Kirim kode' }).click()
  await expect(
    page.getByRole('heading', { name: 'Masukkan kode' }),
  ).toBeVisible()
  const kode = (await readFile(`.otp-${email}`, 'utf8')).trim()
  await unlink(`.otp-${email}`)
  await page.getByLabel('Kode').fill(kode)
  await page.getByRole('button', { name: 'Verifikasi' }).click()
  await page.getByLabel('Nama panggilan').fill(nama)
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await page.getByRole('button', { name: 'Ikhwan' }).click()
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await page.getByRole('button', { name: 'Selesai' }).click()
  await expect(page).toHaveURL(/\/hari-ini/)
}

export async function buat(
  page: Page,
  nama: string,
  ikut: boolean,
  awal = 'Pakai contoh Serambi',
) {
  await page.goto('/halaqah?baru=1')
  const lembar = page.getByRole('dialog', { name: 'Halaqah baru' })
  await expect(lembar).toBeVisible()
  await lembar.getByLabel('Nama', { exact: true }).fill(nama)
  await lembar.getByRole('radio', { name: new RegExp(awal) }).click()
  if (ikut) {
    await lembar.getByRole('radio', { name: /^PJ/ }).click()
  }
  await lembar.getByRole('button', { name: 'Buka halaqah' }).click()
  await expect(page.getByRole('heading', { name: nama, level: 1 })).toBeVisible(
    { timeout: 15_000 },
  )
  return new URL(page.url()).pathname.split('/').pop()!
}
