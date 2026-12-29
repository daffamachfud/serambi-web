import { expect, test, type Page } from '@playwright/test'
import { hijriah, labelHijriah } from '../../src/lib/domain/hijriah'
import { hariAmalan } from '../../src/lib/domain/maghrib'
import { tambahHari } from '../../src/lib/domain/waktu'
import { buat, masuk } from './bantu'

async function tungguSimpan(page: Page) {
  await expect(page.getByText('Menyimpan isian')).toHaveCount(0, {
    timeout: 15_000,
  })
}

test('anggota mengisi, mengubah, dan mengosongkan amalan harian', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await masuk(page)
  await expect(
    page.getByRole('heading', { name: 'Belum ada halaqah' }),
  ).toBeVisible()

  const id = await buat(page, 'Halaqah Pagi', true)
  await page.goto(`/hari-ini?halaqah=${id}`)
  const hari = hariAmalan(new Date(), {
    lat: -6.9175,
    lng: 107.6191,
    zonaWaktu: 'Asia/Jakarta',
  })
  const bulan = hijriah(hari, { geserBulan: {} }).bulan

  if (bulan === 8 || bulan === 9) {
    await expect(
      page.getByRole('heading', {
        name: bulan === 8 ? 'Pemanasan Ramadhan' : 'Ramadhan',
        level: 2,
      }),
    ).toBeVisible()
    return
  }

  const dhuha = page.getByRole('article', { name: 'Dhuha 4 rakaat' })
  const cek = dhuha.getByRole('checkbox')
  await expect(cek).toHaveAttribute('aria-checked', 'false')
  await cek.click()
  await expect(dhuha.getByText('Sudah, 4 rakaat')).toBeVisible()

  await dhuha.getByRole('button', { name: 'Pilihan lain' }).click()
  await dhuha.getByRole('button', { name: '2 rakaat', exact: true }).click()
  await expect(cek).toHaveAttribute('aria-checked', 'mixed')
  await dhuha.getByRole('button', { name: 'Lebih dari 4 rakaat, plus' }).click()
  await expect(dhuha.getByText('Plus', { exact: true })).toBeVisible()
  await dhuha.getByRole('button', { name: 'Tidak melakukan' }).click()
  await expect(dhuha.getByText('Tidak melakukan').first()).toBeVisible()
  await tungguSimpan(page)

  await page.reload()
  await expect(dhuha.locator('p').first()).toHaveText('Tidak melakukan')
  await dhuha.getByRole('button', { name: 'Pilihan lain' }).click()
  await dhuha.getByRole('button', { name: 'Kosongkan' }).click()
  await expect(dhuha.getByText('Target 4 rakaat')).toBeVisible()

  const tilawah = page.getByRole('article', { name: 'Tilawah 5 lembar' })
  await tilawah.getByRole('checkbox').click()
  await tilawah.getByRole('button', { name: 'Pilihan lain' }).click()
  await tilawah.getByRole('button', { name: 'Tambah Tilawah 5 lembar' }).click()
  await expect(tilawah.getByText('6 lembar, lebih 1 dari target')).toBeVisible()

  const masjid = page.getByRole('article', { name: '5 waktu di masjid' })
  await masjid
    .getByRole('checkbox', { name: '5 waktu di masjid, Subuh' })
    .click()
  await masjid
    .getByRole('checkbox', { name: '5 waktu di masjid, Dzuhur' })
    .click()
  await expect(masjid.getByText('2 dari 5 di masjid')).toBeVisible()

  await page.getByRole('button', { name: 'Tambah Puasa sunnah' }).click()
  await page.getByRole('button', { name: "Tambah Khatam Al-Qur'an" }).click()
  await tungguSimpan(page)
  await page.reload()
  await expect(dhuha.getByText('Target 4 rakaat')).toBeVisible()
  await expect(tilawah.getByText('6 lembar, lebih 1 dari target')).toBeVisible()
  await expect(masjid.getByText('2 dari 5 di masjid')).toBeVisible()
  await expect(page.getByText('1 dari 2 hari')).toBeVisible()
  await expect(page.getByText(/1 dari 1 kali bulan ini/)).toBeVisible()

  const udzur = page.getByRole('switch', { name: 'Sedang udzur' })
  await udzur.click()
  await expect(udzur).toHaveAttribute('aria-checked', 'true')
  await expect(
    page.getByRole('heading', { name: 'Tidak dihitung saat udzur' }),
  ).toBeVisible()
  await expect(dhuha).toHaveCount(0)
  await tungguSimpan(page)
  await udzur.click()
  await expect(dhuha).toBeVisible()
  await tungguSimpan(page)

  const strip = page.getByRole('navigation', { name: 'Pilih hari' })
  await expect(strip.getByRole('link')).toHaveCount(7)
  const kemarin = tambahHari(hari, -1)
  await strip.getByRole('link').nth(5).click()
  await expect(page).toHaveURL(new RegExp(`hari=${kemarin}`))
  await expect(
    page.getByRole('heading', {
      name: labelHijriah(hijriah(kemarin, { geserBulan: {} })),
      level: 2,
    }),
  ).toBeVisible()
  await expect(dhuha.getByText('Target 4 rakaat')).toBeVisible()
  await dhuha.getByRole('checkbox').click()
  await tungguSimpan(page)
  await expect(page).toHaveURL(new RegExp(`hari=${kemarin}`))
  await page.reload()
  await expect(page).toHaveURL(new RegExp(`hari=${kemarin}`))
  await expect(dhuha.getByText('Sudah, 4 rakaat')).toBeVisible()

  await strip.getByRole('link').nth(0).click()
  await expect(page.getByText('Hari ini sudah terkunci')).toBeVisible()
  await expect(dhuha.getByRole('checkbox')).toBeDisabled()
  await expect(udzur).toBeDisabled()

  await page.goto(`/halaqah/${id}`)
  await expect(page.getByText('1 dari 1 sudah isi hari ini')).toBeVisible()

  const kedua = await buat(page, 'Halaqah Kosong', true, 'Mulai kosong')
  await page.goto(`/hari-ini?halaqah=${kedua}`)
  await expect(
    page.getByRole('heading', { name: 'Belum ada amalan' }),
  ).toBeVisible()
  await page
    .getByRole('navigation', { name: 'Pilih halaqah' })
    .getByRole('link', { name: 'Halaqah Pagi' })
    .click()
  await expect(tilawah.getByText('6 lembar, lebih 1 dari target')).toBeVisible()
})

test('host yang tidak ikut mengisi diarahkan ke Pantau', async ({ page }) => {
  test.setTimeout(90_000)
  await masuk(page)
  await buat(page, 'Halaqah Pantau', false)
  await page.goto('/hari-ini')
  await expect(
    page.getByRole('heading', { name: 'Kamu belum ikut mengisi amalan' }),
  ).toBeVisible()
  await page.getByRole('link', { name: 'Buka Pantau' }).click()
  await expect(page).toHaveURL(/\/pantau/)
})
