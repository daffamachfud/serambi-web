import { randomUUID } from 'node:crypto'
import { readFile, unlink } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'

async function masuk(
  page: Page,
  nama: string,
  jenis: 'Ikhwan' | 'Akhwat' = 'Ikhwan',
  undangan?: string,
) {
  const email = `halaqah-${randomUUID()}@contoh.com`
  if (undangan) {
    await page.goto(undangan)
    await page.getByRole('button', { name: 'Masuk untuk bergabung' }).click()
    await expect(page).toHaveURL(/\/masuk/)
  } else {
    await page.goto('/masuk')
  }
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
  await page.getByRole('button', { name: jenis }).click()
  await page.getByRole('button', { name: 'Lanjut' }).click()
  await page.getByRole('button', { name: 'Selesai' }).click()
  await expect(page).toHaveURL(undangan ? /\/u\// : /\/hari-ini/)
}

test('host membuka halaqah, menerima anggota, dan mengundang lewat tautan', async ({
  page,
  browser,
}) => {
  test.setTimeout(90_000)
  const nama = `Al-Fajr ${randomUUID().slice(0, 6)}`
  await masuk(page, 'Salman')
  await page.goto('/profil')
  await page.getByRole('link', { name: 'Buka halaqah baru' }).click()
  const lembar = page.getByRole('dialog', { name: 'Halaqah baru' })
  await expect(lembar).toBeVisible()
  await lembar.getByLabel('Nama', { exact: true }).fill(nama)
  await lembar.getByLabel('Jadwal').fill('Rabu 19.30')
  await lembar.getByRole('button', { name: 'Buka halaqah' }).click()
  await expect(page.getByRole('heading', { name: nama, level: 1 })).toBeVisible(
    { timeout: 15_000 },
  )
  const detail = page.url()
  await expect(
    page.getByRole('navigation', { name: 'Menu utama' }).getByRole('link'),
  ).toHaveText(['Pantau', 'Halaqah'])

  const konteksAnggota = await browser.newContext({
    baseURL: 'http://localhost:3000',
  })
  const konteksUndang = await browser.newContext({
    baseURL: 'http://localhost:3000',
  })
  try {
    const anggota = await konteksAnggota.newPage()
    await masuk(anggota, 'Bilal')
    await anggota.goto('/halaqah')
    await expect(
      anggota.getByRole('heading', { name: 'Belum ada halaqah' }),
    ).toBeVisible()
    await anggota.getByRole('link', { name: 'Cari halaqah' }).click()
    await expect(anggota.getByRole('link', { name: /Haizum/ })).toBeVisible()
    await expect(anggota.getByRole('link', { name: /Az-Zahra/ })).toHaveCount(0)
    await anggota.getByRole('searchbox', { name: 'Cari halaqah' }).fill(nama)
    await expect(anggota.getByRole('link', { name: /Haizum/ })).toHaveCount(0)
    await anggota.getByRole('link', { name: new RegExp(nama) }).click()
    await anggota.getByRole('button', { name: 'Minta bergabung' }).click()
    await anggota
      .getByLabel('Pesan kenalan untuk host')
      .fill('Assalamualaikum, saya Bilal')
    await anggota.getByRole('button', { name: 'Kirim permintaan' }).click()
    await expect(anggota.getByText('Menunggu persetujuan')).toBeVisible()

    await page.goto('/halaqah')
    await expect(
      page.getByRole('link', { name: 'Halaqah, 1 permintaan menunggu' }),
    ).toBeVisible()
    await expect(page.getByText('1 menunggu')).toBeVisible()
    await page.goto(detail)
    await expect(page.getByText('Assalamualaikum, saya Bilal')).toBeVisible()
    await page.getByRole('button', { name: 'Terima Bilal' }).click()
    await expect(
      page.getByRole('button', { name: 'Terima Bilal' }),
    ).toHaveCount(0)

    await anggota.goto(detail)
    await expect(anggota.getByText('0 dari 1 sudah isi hari ini')).toBeVisible()
    await expect(
      anggota.getByRole('button', { name: /Undang lewat tautan/ }),
    ).toHaveCount(0)
    await expect(anggota.getByText('Khusus ikhwan')).toHaveCount(0)

    await page.getByRole('button', { name: /Undang lewat tautan/ }).click()
    const kolom = page.getByRole('textbox', { name: 'Tautan undangan' })
    await expect(kolom).toHaveValue(/\/u\/[A-Za-z0-9_-]{16,}/)
    const tautan = await kolom.inputValue()

    const diundang = await konteksUndang.newPage()
    await masuk(diundang, 'Zaid', 'Ikhwan', tautan)
    await expect(
      diundang.getByRole('heading', { name: `Kamu diundang ke ${nama}` }),
    ).toBeVisible()
    await diundang.getByRole('button', { name: 'Masuk halaqah' }).click()
    await expect(diundang).toHaveURL(detail)
    await expect(
      diundang.getByText('0 dari 2 sudah isi hari ini'),
    ).toBeVisible()

    await diundang.getByRole('button', { name: 'Keluar dari halaqah' }).click()
    await diundang
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Keluar', exact: true })
      .click()
    await expect(diundang).toHaveURL(/\/halaqah$/)
    await expect(
      diundang.getByRole('heading', { name: 'Belum ada halaqah' }),
    ).toBeVisible()

    await page.getByRole('button', { name: 'Matikan tautan' }).click()
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Matikan', exact: true })
      .click()
    await expect(kolom).toHaveCount(0)
    await diundang.goto(tautan)
    await expect(
      diundang.getByRole('heading', { name: 'Undangan tidak berlaku' }),
    ).toBeVisible()
  } finally {
    await konteksAnggota.close()
    await konteksUndang.close()
  }
})

test('akun akhwat melihat halaqah yang sesuai dan bisa membatalkan permintaan', async ({
  page,
}) => {
  await masuk(page, 'Aisyah', 'Akhwat')
  await page.goto('/halaqah/cari')
  await expect(page.getByRole('link', { name: /Az-Zahra/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /Haizum/ })).toHaveCount(0)
  await page.getByRole('link', { name: /Az-Zahra/ }).click()
  await page.getByRole('button', { name: 'Minta bergabung' }).click()
  await page.getByRole('button', { name: 'Kirim permintaan' }).click()
  await expect(page.getByText('Menunggu persetujuan')).toBeVisible()
  await page.getByRole('button', { name: 'Batalkan permintaan' }).click()
  await expect(
    page.getByRole('button', { name: 'Minta bergabung' }),
  ).toBeVisible()
})
