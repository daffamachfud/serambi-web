import { expect, test } from '@playwright/test'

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
  await expect(page.getByRole('link', { name: 'Lihat komponen dasar' })).toHaveCount(
    0,
  )
  await expect(page.getByRole('link', { name: 'Buka kerangka layar' })).toHaveCount(
    0,
  )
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

test('kerangka tab Hari ini terbuka', async ({ page }) => {
  await page.goto('/hari-ini')
  await expect(
    page.getByRole('heading', { name: 'Hari ini' }).first(),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Halaqah' }).click()
  await expect(
    page.getByRole('heading', { name: 'Halaqah' }).first(),
  ).toBeVisible()
})
