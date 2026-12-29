import { expect, test } from '@playwright/test'
import { buat, masuk } from './bantu'

test('host memantau anggota tanpa melihat keterangan udzur', async ({
  page,
  browser,
}, info) => {
  test.setTimeout(180_000)
  await masuk(page, 'Hanif')
  const id = await buat(page, 'Halaqah Rekap', false)
  await page.getByRole('button', { name: /Undang lewat tautan/ }).click()
  const tautan = await page
    .getByRole('textbox', { name: 'Tautan undangan' })
    .inputValue()

  await page.goto('/pantau')
  await expect(page.getByText('0/0')).toBeVisible()
  await page.getByRole('link', { name: /Halaqah Rekap/ }).click()
  await expect(
    page.getByRole('heading', { name: 'Belum ada anggota' }),
  ).toBeVisible({ timeout: 15_000 })

  const konteks = await browser.newContext(info.project.use)
  const anggota = await konteks.newPage()
  await masuk(anggota, 'Umar')
  await anggota.goto(tautan)
  await anggota.getByRole('button', { name: 'Masuk halaqah' }).click()
  await expect(anggota).toHaveURL(new RegExp(`/halaqah/${id}$`), {
    timeout: 15_000,
  })

  await page.goto('/pantau')
  await expect(page.getByText('0/1')).toBeVisible()
  await expect(page.getByText('Perlu disapa', { exact: true })).toHaveCount(0)

  await anggota.goto(`/hari-ini?halaqah=${id}`)
  const cek = anggota.getByRole('article').first().getByRole('checkbox').first()
  await cek.click()
  await expect(cek).toHaveAttribute('aria-checked', 'true')
  await expect(anggota.getByText('Menyimpan isian')).toHaveCount(0, {
    timeout: 15_000,
  })

  await page.goto(`/pantau/${id}`)
  await expect(page.getByText('1/1')).toBeVisible()
  const baris = page.getByRole('link', { name: /Umar/ })
  await expect(baris).toContainText('Sudah isi hari ini')
  await expect(baris).toContainText(/[1-9]\d*%/)
  await page.getByRole('tab', { name: 'Bulan' }).click()
  await expect(page.getByText('rata-rata bulan')).toBeVisible()
  await expect(baris).toContainText(/[1-9]\d*%/)

  const grup = await page
    .getByRole('link', { name: 'Rekap ke grup WA' })
    .getAttribute('href')
  const pesan = new URL(grup!).searchParams.get('text')
  expect(pesan).toContain('Sudah isi hari ini: 1 dari 1 orang')
  expect(pesan).not.toContain('Umar')

  await baris.click()
  await expect(
    page.getByRole('heading', { name: 'Umar', level: 1 }),
  ).toBeVisible({ timeout: 15_000 })
  await expect(
    page.getByRole('cell', { name: 'Penuh' }).filter({ visible: true }),
  ).toHaveCount(1)
  await page.getByLabel('Catatan baru').fill('Sedang ujian pekan ini')
  await page.getByRole('button', { name: 'Simpan catatan' }).click()
  await expect(
    page.getByRole('paragraph').filter({ hasText: 'Sedang ujian pekan ini' }),
  ).toBeVisible()
  await expect(page.getByLabel('Catatan baru')).toHaveValue('')

  await anggota.getByRole('switch', { name: /Sedang udzur/ }).click()
  await expect(anggota.getByText('Menyimpan isian')).toHaveCount(0, {
    timeout: 15_000,
  })
  await page.reload()
  await expect(
    page.getByRole('cell', { name: 'Tidak dihitung' }).first(),
  ).toBeVisible()
  await expect(page.getByRole('cell', { name: 'Penuh' })).toHaveCount(0)
  await expect(page.getByText(/udzur/i)).toHaveCount(0)

  await anggota.goto(`/pantau/${id}`)
  await expect(
    anggota.getByRole('heading', { name: 'Khusus host' }),
  ).toBeVisible()
  await konteks.close()
})
