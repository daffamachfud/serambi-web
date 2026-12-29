import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

async function masukDenganEmail(page: Page, email: string) {
  await page.goto('/masuk')
  await page.getByRole('button', { name: 'Masuk dengan email' }).click()
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Kirim kode' }).click()
  await expect(
    page.getByRole('heading', { name: 'Masukkan kode' }),
  ).toBeVisible()
  const kode = (await readFile(`.otp-${email}`, 'utf8')).trim()
  await page.getByLabel('Kode').fill(kode)
  await page.getByRole('button', { name: 'Verifikasi' }).click()
  await lengkapiProfil(page)
}

async function lengkapiProfil(page: Page, nama = 'Haizum') {
  await expect(page).toHaveURL(/\/lengkapi/)
  await expect(
    page.getByRole('heading', { name: 'Mau dipanggil siapa?' }),
  ).toBeVisible()
  await page.getByLabel('Nama panggilan').fill(nama)
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await expect(
    page.getByRole('heading', { name: 'Kamu ikhwan atau akhwat?' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Ikhwan' }).click()
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await expect(
    page.getByRole('heading', { name: 'Nomor WhatsApp' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Selesai' }).click()
  await expect(page).toHaveURL(/\/hari-ini/)
}

test('halaman masuk menampilkan fondasi tanpa OTP WhatsApp', async ({
  page,
}) => {
  await page.goto('/masuk')
  await expect(
    page.getByRole('heading', { name: 'Halaqah yang tenang' }),
  ).toBeVisible()
  const email = page.getByRole('button', { name: 'Masuk dengan email' })
  const google = page.getByRole('button', { name: 'Lanjut dengan Google' })
  await expect(email).toBeVisible()
  await expect(google).toBeVisible()
  await expect(google.locator('svg')).toBeVisible()
  const kotakEmail = await email.boundingBox()
  const kotakGoogle = await google.boundingBox()
  expect(kotakEmail?.y ?? 0).toBeLessThan(kotakGoogle?.y ?? 0)
  await expect(page.getByText('OTP WhatsApp')).toHaveCount(0)
  await expect(
    page.getByRole('link', { name: 'Lihat komponen dasar' }),
  ).toHaveCount(0)
  await expect(
    page.getByRole('link', { name: 'Buka kerangka layar' }),
  ).toHaveCount(0)
})

test('halaman awal adalah layar masuk', async ({ page }) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'Halaqah yang tenang' }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Masuk dengan email' }),
  ).toBeVisible()
})

test('layar aplikasi meminta masuk dulu', async ({ page }) => {
  await page.goto('/hari-ini')
  await expect(page).toHaveURL(/\/masuk/)
  await expect(
    page.getByRole('button', { name: 'Masuk dengan email' }),
  ).toBeVisible()
})

test('masuk dengan Google lokal membuka Hari ini', async ({ page }) => {
  await page.goto('/masuk')
  await page.getByRole('button', { name: 'Lanjut dengan Google' }).click()
  await expect(
    page.getByRole('heading', { name: 'Masuk dengan Google' }),
  ).toBeVisible()
  await page
    .getByRole('button', { name: 'Masuk dengan akun Google lokal' })
    .click()
  await lengkapiProfil(page, 'Google')
  await page.getByRole('link', { name: 'Profil' }).click()
  await expect(page).toHaveURL(/\/profil/)
  await expect(page.getByText('google@contoh.com')).toBeVisible()
  await expect(page.getByText('Google', { exact: true })).toBeVisible()
})

test('masuk dengan email membuka Hari ini', async ({ page }) => {
  await masukDenganEmail(page, `haizum-${test.info().project.name}@contoh.com`)
  await expect(
    page.getByRole('heading', { name: 'Hari ini' }).first(),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'Pantau' })).toHaveCount(0)
  await page
    .getByRole('navigation', { name: 'Menu utama' })
    .getByRole('link', { name: 'Halaqah', exact: true })
    .click()
  // Tanpa `exact`, judul "Belum ada halaqah" di halaman sebelumnya ikut cocok.
  await expect(
    page.getByRole('heading', { name: 'Halaqah', level: 1, exact: true }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Profil' }).click()
  await expect(page.getByRole('heading', { name: 'Profil' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Keluar' })).toBeVisible()
})

test('pratinjau komponen bisa dipakai', async ({ page }) => {
  await page.goto('/pratinjau')
  await expect(page.getByRole('heading', { name: 'Pratinjau' })).toBeVisible()
  await page.getByRole('switch', { name: 'Sedang udzur' }).click()
  await expect(
    page.getByRole('switch', { name: 'Sedang udzur' }),
  ).toHaveAttribute('aria-checked', 'true')
  await page.getByRole('button', { name: 'Tambah lembar tilawah' }).click()
  await expect(page.getByText('4', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Buka lembar' }).click()
  await expect(
    page.getByRole('dialog', { name: 'Contoh amalan' }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Batal' }).click()
  await expect(page.getByRole('dialog', { name: 'Contoh amalan' })).toHaveCount(
    0,
  )
})
