import { randomUUID } from 'node:crypto'
import { readFile, unlink } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

async function masuk(page: Page) {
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
  await page.getByLabel('Nama panggilan').fill('Raka')
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await page.getByRole('button', { name: 'Ikhwan' }).click()
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await page.getByRole('button', { name: 'Selesai' }).click()
  await expect(page).toHaveURL(/\/hari-ini/)
}

async function buat(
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

test('anggota mengatur dan melihat contoh pengingat email', async ({
  page,
}, info) => {
  test.setTimeout(90_000)
  await masuk(page)
  await page.goto('/profil')
  const saklar = page.getByRole('switch', { name: 'Pengingat email' })
  await expect(saklar).toHaveAttribute('aria-checked', 'false')
  await page.getByRole('button', { name: 'Lihat contoh email' }).click()
  await expect(
    page.getByText('Masuk ke halaqah yang kamu ikuti untuk mencoba pengingat'),
  ).toBeVisible()

  const id = await buat(page, 'Halaqah Pengingat', true)
  await page.goto(`/hari-ini?halaqah=${id}`)
  await page.getByRole('link', { name: 'Atur pengingat email' }).click()
  await expect(page).toHaveURL(/\/profil/)

  await saklar.click()
  await expect(saklar).toHaveAttribute('aria-checked', 'true')
  await page.reload()
  await expect(saklar).toHaveAttribute('aria-checked', 'true')

  await page.getByRole('button', { name: 'Lihat contoh email' }).click()
  await expect(
    page.getByText('[Uji coba] Pengingat amalan Halaqah Pengingat'),
  ).toBeVisible()
  await saklar.scrollIntoViewIfNeeded()
  if (process.env.TANGKAP_PENGINGAT) {
    await page.screenshot({
      path: `/tmp/serambi-shot/pengingat-${info.project.name}.png`,
      fullPage: true,
    })
  }

  await saklar.click()
  await expect(saklar).toHaveAttribute('aria-checked', 'false')
  await page.reload()
  await expect(saklar).toHaveAttribute('aria-checked', 'false')

  const tanpaIzin = await page.request.get('/api/pengingat')
  expect(tanpaIzin.status()).toBe(401)
})
