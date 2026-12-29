import { expect, test } from '@playwright/test'
import { buat, masuk } from './bantu'

test('raport kosong mengarahkan ke pencarian halaqah', async ({ page }) => {
  await masuk(page)
  await page.goto('/raport')
  await expect(
    page.getByRole('heading', { name: 'Belum ada raport' }),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'Cari halaqah' })).toBeVisible()
})

test('isian hari ini muncul di keempat rentang raport', async ({ page }) => {
  test.setTimeout(90_000)
  await masuk(page)
  const id = await buat(page, 'Halaqah Raport', true)
  await page.goto('/raport')
  await expect(
    page.getByRole('heading', { name: 'Belum ada catatan' }),
  ).toBeVisible()

  await page.goto(`/hari-ini?halaqah=${id}`)
  const cek = page.getByRole('article').first().getByRole('checkbox').first()
  await cek.click()
  await expect(cek).toHaveAttribute('aria-checked', 'true')
  await expect(page.getByText('Menyimpan isian')).toHaveCount(0, {
    timeout: 15_000,
  })

  await page.goto('/raport')
  const segmen = page.getByRole('navigation', { name: 'Rentang raport' })
  await expect(
    segmen.getByRole('link', { name: 'Bulan', exact: true }),
  ).toHaveAttribute('aria-current', 'page')
  await expect(page.getByText('1/1', { exact: true })).toBeVisible()
  await expect(
    page.getByRole('link', { name: /, hari ini, [1-9]\d*%$/ }),
  ).toBeVisible()
  await expect(page.getByText(/^Penuh 1, sebagian 0/)).toHaveCount(1)

  await expect(page.getByRole('heading', { name: 'Rewind' })).toBeVisible()
  await expect(
    page.getByText(/^Rewind .+ terbit saat maghrib di hari terakhir\.$/),
  ).toBeVisible()

  await segmen.getByRole('link', { name: 'Pekan', exact: true }).click()
  await expect(page).toHaveURL(/tampil=pekan/)
  await expect(
    page.getByRole('cell', { name: 'Penuh' }).filter({ visible: true }),
  ).toHaveCount(1)
  await expect(page.getByText('Rata-rata pekan')).toBeVisible()

  await segmen.getByRole('link', { name: 'Tahun', exact: true }).click()
  await expect(page).toHaveURL(/tampil=tahun/)
  await page.getByRole('link', { name: /Bulan berjalan, 1 dari 1/ }).click()
  await expect(page).toHaveURL(/tampil=bulan&periode=/)

  await segmen.getByRole('link', { name: 'Hari', exact: true }).click()
  await expect(page).toHaveURL(/tampil=hari/)
  await page.getByRole('link', { name: /1 dari \d+ terpenuhi/ }).click()
  await expect(page).toHaveURL(new RegExp(`/hari-ini\\?halaqah=${id}`))
})

test('rewind bulan tanpa catatan memberi penjelasan', async ({ page }) => {
  await masuk(page)
  await buat(page, 'Halaqah Rewind', true)
  await page.goto('/raport/rewind/1400-01')
  await expect(
    page.getByRole('heading', { name: 'Belum ada rewind' }),
  ).toBeVisible()
})
