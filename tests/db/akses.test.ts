// @vitest-environment node
import { execFileSync } from 'node:child_process'
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from 'node:fs'
import path from 'node:path'
import postgres from 'postgres'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { contohIkhwan } from '../../src/data/contoh-amalan'

type Baris = Record<string, unknown>
type Pengguna = string | null

const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`

const hanif = id(101)
const fajar = id(102)
const raka = id(103)
const umar = id(104)
const nurAini = id(201)
const nadia = id(202)
const baru = id(301)
const lama = id(302)

const haizum = id(2)
const rahmah = id(4)
const azzahra = id(6)

const tabel = [
  'profiles',
  'ruang',
  'halaqah',
  'keanggotaan',
  'permintaan_gabung',
  'undangan',
  'daftar_amalan',
  'amalan',
  'isian',
  'isian_periode',
  'udzur',
  'catatan_host',
  'pengingat_email',
  'pengiriman_pengingat',
  'pengingat_rahasia',
]

let folder = ''
let bin = ''
let jalan = false
let db: postgres.Sql | undefined
let hari = ''

function cariBin(): string {
  const kandidat: string[] = []
  if (process.env.PG_BIN) kandidat.push(process.env.PG_BIN)
  kandidat.push(...(process.env.PATH ?? '').split(path.delimiter))
  kandidat.push(
    '/opt/homebrew/opt/postgresql@16/bin',
    '/opt/homebrew/opt/postgresql/bin',
    '/usr/local/opt/postgresql@16/bin',
    '/usr/local/opt/postgresql/bin',
  )
  if (existsSync('/usr/lib/postgresql')) {
    const versi = readdirSync('/usr/lib/postgresql').sort(
      (a, b) => Number(b) - Number(a),
    )
    kandidat.push(
      ...versi.map((v) => path.join('/usr/lib/postgresql', v, 'bin')),
    )
  }
  const hasil = kandidat.find(
    (d) =>
      d &&
      existsSync(path.join(d, 'initdb')) &&
      existsSync(path.join(d, 'pg_ctl')),
  )
  if (!hasil) {
    throw new Error(
      'Postgres tidak ditemukan. Pasang Postgres atau isi PG_BIN untuk menjalankan tes database.',
    )
  }
  return hasil
}

function koneksi(): postgres.Sql {
  if (!db) throw new Error('Database tes belum siap')
  return db
}

async function q(sql: string): Promise<Baris[]> {
  const hasil = await koneksi().unsafe(sql)
  return Array.from(hasil) as Baris[]
}

async function sebagai(pengguna: Pengguna | 'admin') {
  await q('reset role')
  if (pengguna === 'admin') {
    await q("select set_config('request.jwt.claim.sub', '', true)")
    return
  }
  await koneksi().unsafe(
    "select set_config('request.jwt.claim.sub', $1, true)",
    [pengguna ?? ''],
  )
  await q(pengguna ? 'set local role authenticated' : 'set local role anon')
}

async function ditolak(
  sql: string,
  pola = /permission denied|row-level security|tidak|terkunci|hanya/i,
) {
  await q('savepoint coba')
  let pesan = ''
  try {
    await q(sql)
  } catch (error) {
    pesan = error instanceof Error ? error.message : String(error)
  }
  await q('rollback to savepoint coba')
  await q('release savepoint coba')
  expect(pesan, `Seharusnya ditolak: ${sql}`).toMatch(pola)
}

function tes(nama: string, isi: () => Promise<void>) {
  it(nama, async () => {
    await q('begin')
    try {
      await isi()
    } finally {
      await q('rollback')
    }
  })
}

async function amalan(hid: string, jenis: 'harian' | 'periode' = 'harian') {
  await sebagai('admin')
  const syarat =
    jenis === 'harian'
      ? "a.jenis in ('satu', 'grup', 'jumlah')"
      : "a.jenis in ('pekanan', 'bulanan')"
  const hasil = await q(`
    select a.id, a.daftar_id
    from public.amalan a
    join public.daftar_amalan d on d.id = a.daftar_id
    where d.halaqah_id = '${hid}' and ${syarat}
    order by a.id
    limit 1
  `)
  const baris = hasil[0]
  if (!baris) throw new Error('Amalan tes tidak ditemukan')
  return { id: String(baris.id), daftar: String(baris.daftar_id) }
}

function tambahIsian(hid: string, pid: string, aid: string, tanggal = hari) {
  return `insert into public.isian
    (halaqah_id, profile_id, amalan_id, hari, kode, nilai, status, plus)
    values ('${hid}', '${pid}', '${aid}', '${tanggal}', '"ok"', 1, 'penuh', false)`
}

function geser(tanggal: string, n: number) {
  const d = new Date(`${tanggal}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

beforeAll(async () => {
  bin = cariBin()
  folder = mkdtempSync('/tmp/serambi-db-')
  const data = path.join(folder, 'data')
  execFileSync(
    path.join(bin, 'initdb'),
    ['-D', data, '-U', 'postgres', '--auth=trust', '--no-locale', '-E', 'UTF8'],
    { stdio: 'pipe' },
  )
  execFileSync(
    path.join(bin, 'pg_ctl'),
    [
      '-D',
      data,
      '-o',
      `-k ${folder} -h '' -p 55439 -c fsync=off -c synchronous_commit=off -c full_page_writes=off`,
      '-l',
      path.join(folder, 'log'),
      '-w',
      'start',
    ],
    { stdio: 'pipe' },
  )
  jalan = true
  db = postgres({
    path: path.join(folder, '.s.PGSQL.55439'),
    database: 'postgres',
    user: 'postgres',
    max: 1,
    onnotice: () => {},
  })

  await q(`
    create role anon nologin;
    create role authenticated nologin;
    create schema auth;
    create table auth.users (
      instance_id uuid,
      id uuid primary key,
      aud text,
      role text,
      email text,
      encrypted_password text,
      email_confirmed_at timestamptz,
      raw_app_meta_data jsonb,
      raw_user_meta_data jsonb,
      created_at timestamptz,
      updated_at timestamptz,
      confirmation_token text,
      recovery_token text,
      email_change_token_new text,
      email_change text
    );
    create table auth.identities (
      id uuid primary key,
      user_id uuid references auth.users(id),
      identity_data jsonb,
      provider text,
      provider_id text,
      last_sign_in_at timestamptz,
      created_at timestamptz,
      updated_at timestamptz,
      unique (provider, provider_id)
    );
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    grant usage on schema public, auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
    insert into auth.users (id, email, raw_user_meta_data) values
      ('${lama}', 'lama@contoh.com', '{"nama":"Akun lama","jenis":"ikhwan"}'),
      ('${baru}', 'baru@contoh.com', '{}');
  `)

  const migrasi = path.join(process.cwd(), 'supabase/migrations')
  for (const nama of readdirSync(migrasi)
    .filter((n) => n.endsWith('.sql'))
    .sort()) {
    try {
      await q(readFileSync(path.join(migrasi, nama), 'utf8'))
    } catch (error) {
      throw new Error(`Migrasi ${nama} gagal`, { cause: error })
    }
  }
  await q(readFileSync(path.join(process.cwd(), 'supabase/seed.sql'), 'utf8'))
  await q(
    `insert into public.profiles (id, nama, jenis) values ('${baru}', 'Akun baru', 'ikhwan')`,
  )
  const tanggal = await q(
    "select (timezone('Asia/Jakarta', now()))::date::text as hari",
  )
  hari = String(tanggal[0]?.hari)

  for (const [hid, pid] of [
    [haizum, raka],
    [haizum, fajar],
    [azzahra, nadia],
  ] as const) {
    const a = await amalan(hid)
    const p = await amalan(hid, 'periode')
    await q(tambahIsian(hid, pid, a.id))
    await q(`insert into public.isian_periode (profile_id, amalan_id, kunci, angka)
      values ('${pid}', '${p.id}', '2026-12-28', 1)`)
    await q(
      `insert into public.udzur (profile_id, hari) values ('${pid}', '${hari}')`,
    )
  }

  await q(`
    insert into public.catatan_host (halaqah_id, tentang, penulis, isi) values
      ('${haizum}', '${raka}', '${hanif}', 'Catatan tentang Raka'),
      ('${haizum}', '${fajar}', '${hanif}', 'Catatan tentang Fajar'),
      ('${azzahra}', '${nadia}', '${nurAini}', 'Catatan tentang Nadia');
    insert into public.undangan (halaqah_id, token, peran, aktif, dibuat_oleh) values
      ('${haizum}', 'undangan-aktif-untuk-tes', 'anggota', true, '${hanif}'),
      ('${haizum}', 'undangan-mati-untuk-tes', 'anggota', false, '${hanif}');
    insert into public.permintaan_gabung (halaqah_id, profile_id, pesan) values
      ('${haizum}', '${baru}', 'Ingin bergabung');
  `)
}, 60000)

afterAll(async () => {
  try {
    if (db) await db.end({ timeout: 5 })
  } finally {
    if (jalan) {
      execFileSync(
        path.join(bin, 'pg_ctl'),
        ['-D', path.join(folder, 'data'), '-m', 'immediate', '-w', 'stop'],
        { stdio: 'pipe' },
      )
    }
    if (folder) rmSync(folder, { recursive: true, force: true })
  }
})

describe('akses database', () => {
  tes('semua tabel aplikasi memakai RLS', async () => {
    const hasil = await q(`
      select c.relname, c.relrowsecurity
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'r'
    `)
    expect(hasil.map((r) => r.relname).sort()).toEqual([...tabel].sort())
    expect(hasil.every((r) => r.relrowsecurity === true)).toBe(true)
  })

  tes('seed dan profil lama tersimpan lengkap', async () => {
    expect(await q('select count(*)::int as n from public.amalan')).toEqual([
      { n: 111 },
    ])
    expect(
      await q(`
        select r.nama, h.untuk from public.halaqah h
        join public.ruang r on r.id = h.ruang_id order by r.nama
      `),
    ).toEqual([
      { nama: 'Ar-Rahmah', untuk: 'ikhwan' },
      { nama: 'Az-Zahra', untuk: 'akhwat' },
      { nama: 'Haizum', untuk: 'ikhwan' },
    ])
    expect(
      await q(`select nama, jenis from public.profiles where id = '${lama}'`),
    ).toEqual([{ nama: 'Akun lama', jenis: 'ikhwan' }])
  })

  tes('pengguna tanpa login tidak membaca tabel aplikasi', async () => {
    await sebagai(null)
    for (const nama of tabel) {
      await ditolak(`select * from public.${nama}`, /permission denied/)
    }
    await ditolak(
      `select public.rekap_halaqah('${haizum}', '${hari}', '${hari}')`,
      /permission denied/,
    )
  })

  tes(
    'anggota hanya membaca dan mengubah isian serta udzur miliknya',
    async () => {
      const a = await amalan(haizum)
      await sebagai(raka)
      for (const nama of ['isian', 'isian_periode', 'udzur']) {
        expect(await q(`select profile_id from public.${nama}`)).toEqual([
          { profile_id: raka },
        ])
        const ubah =
          nama === 'isian'
            ? 'plus = true'
            : nama === 'isian_periode'
              ? 'angka = 2'
              : `hari = '${geser(hari, -1)}'`
        expect(
          await q(
            `update public.${nama} set ${ubah} where profile_id = '${fajar}' returning profile_id`,
          ),
        ).toEqual([])
        expect(
          await q(
            `delete from public.${nama} where profile_id = '${fajar}' returning profile_id`,
          ),
        ).toEqual([])
      }
      await ditolak(tambahIsian(haizum, fajar, a.id, geser(hari, -1)))
      await ditolak(
        `insert into public.udzur (profile_id, hari) values ('${fajar}', '${geser(hari, -1)}')`,
      )

      expect(
        await q(
          `update public.isian set plus = true where profile_id = '${raka}' returning plus`,
        ),
      ).toEqual([{ plus: true }])
      expect(
        await q(
          `delete from public.isian where profile_id = '${raka}' returning profile_id`,
        ),
      ).toEqual([{ profile_id: raka }])
      await q(tambahIsian(haizum, raka, a.id))
    },
  )

  tes(
    'host membaca rekap tanpa akses langsung ke isian dan udzur anggota',
    async () => {
      await sebagai(hanif)
      expect(await q('select * from public.isian')).toEqual([])
      expect(await q('select * from public.isian_periode')).toEqual([])
      expect(await q('select * from public.udzur')).toEqual([])

      const panggil = async () =>
        (
          await q(
            `select public.rekap_halaqah('${haizum}', '${hari}', '${hari}') as r`,
          )
        )[0]?.r as {
          orang: { id: string; nama: string; catatan: unknown[] }[]
        } | null

      const rekap = await panggil()
      expect(rekap?.orang.map((o) => o.id).sort()).toEqual([fajar, raka])
      for (const o of rekap!.orang) {
        expect(o.catatan).toEqual([
          { hari, terisi: true, tidakDihitung: true, nilai: {} },
        ])
      }
      expect(JSON.stringify(rekap)).not.toMatch(/udzur/i)
      expect(
        await q(
          `select public.rekap_anggota('${haizum}', '${raka}', '${hari}', '${hari}')->'isian' as r`,
        ),
      ).toEqual([{ r: [] }])

      await sebagai(raka)
      expect(
        await q(`select public.jumlah_sudah_isi('${haizum}', '${hari}') as n`),
      ).toEqual([{ n: 2 }])
      expect(await panggil()).toBeNull()
      expect(
        await q(
          `select public.rekap_anggota('${haizum}', '${fajar}', '${hari}', '${hari}') as r`,
        ),
      ).toEqual([{ r: null }])

      await sebagai(umar)
      expect(await panggil()).toBeNull()
      expect(
        await q(`select public.jumlah_sudah_isi('${haizum}', '${hari}') as n`),
      ).toEqual([{ n: 0 }])
    },
  )

  tes('rekap menjumlahkan nilai yang dihitung saja', async () => {
    const kemarin = geser(hari, -1)
    await sebagai('admin')
    const calon = await q(`
      select a.id, a.daftar_id from public.amalan a
      join public.daftar_amalan d on d.id = a.daftar_id
      where d.halaqah_id = '${haizum}' and d.bulan_hijriah is null
        and a.jenis in ('satu', 'grup', 'jumlah') and a.target_sepekan is null
      order by a.urutan limit 3
    `)
    const [a, b, c] = calon.map((x) => String(x.id))
    await q(`update public.amalan set target_sepekan = 3 where id = '${b}'`)
    await q(
      `update public.amalan set aktif = false, selesai = '${kemarin}' where id = '${c}'`,
    )
    await q(`
      insert into public.isian
        (halaqah_id, profile_id, amalan_id, hari, kode, nilai, status, plus)
      values
        ('${haizum}', '${raka}', '${a}', '${kemarin}', '{"p":"x"}', 0.5, 'sebagian', false),
        ('${haizum}', '${raka}', '${b}', '${kemarin}', '"ok"', 1, 'penuh', false),
        ('${haizum}', '${raka}', '${c}', '${kemarin}', '"ok"', 1, 'penuh', false)
    `)

    await sebagai(hanif)
    const hasil = await q(`
      select o->'catatan' as catatan from jsonb_array_elements(
        public.rekap_halaqah('${haizum}', '${kemarin}', '${kemarin}')->'orang'
      ) o where o->>'id' = '${raka}'
    `)
    expect(hasil[0]?.catatan).toEqual([
      {
        hari: kemarin,
        terisi: true,
        tidakDihitung: false,
        nilai: { [String(calon[0]?.daftar_id)]: 0.5 },
      },
    ])
    const rinci = await q(`
      select jsonb_array_length(
        public.rekap_anggota('${haizum}', '${raka}', '${kemarin}', '${kemarin}')->'isian'
      ) as n
    `)
    expect(rinci).toEqual([{ n: 3 }])
  })

  tes('catatan host ditambah lewat fungsi yang menjaga aturannya', async () => {
    const tambah = (tentang: string, isi: string) =>
      `select public.tambah_catatan('${haizum}', '${tentang}', '${isi}')`
    const baca = async (tentang: string) =>
      (
        await q(
          `select public.rekap_anggota('${haizum}', '${tentang}', '${hari}', '${hari}')->'catatan' as c`,
        )
      )[0]?.c as { isi: string; saya: boolean }[] | null

    await sebagai(hanif)
    await q(tambah(fajar, '  Sedang ujian  '))
    expect((await baca(fajar))?.map((c) => [c.isi, c.saya])).toContainEqual([
      'Sedang ujian',
      true,
    ])
    await ditolak(tambah(fajar, '   '), /1 sampai 1000/)
    await ditolak(tambah(hanif, 'Diri sendiri'), /diri sendiri/)
    await ditolak(tambah(nadia, 'Halaqah lain'), /tidak ada di halaqah/)

    // Fajar host yang ikut mengisi. Catatan tentang dirinya tidak terkirim.
    await sebagai(fajar)
    expect(await baca(fajar)).toBeNull()
    expect(await baca(raka)).toHaveLength(1)

    await sebagai(raka)
    await ditolak(tambah(fajar, 'Bukan host'), /hanya bisa ditulis host/)
  })

  tes('catatan host hanya dibaca host lain di halaqah yang sama', async () => {
    await sebagai(raka)
    expect(await q('select isi from public.catatan_host')).toEqual([])
    await ditolak(
      `insert into public.catatan_host (halaqah_id, tentang, penulis, isi)
       values ('${haizum}', '${fajar}', '${raka}', 'Catatan')`,
    )

    await sebagai(fajar)
    expect(await q('select isi from public.catatan_host')).toEqual([
      { isi: 'Catatan tentang Raka' },
    ])
    await ditolak(
      `insert into public.catatan_host (halaqah_id, tentang, penulis, isi)
       values ('${haizum}', '${fajar}', '${fajar}', 'Catatan')`,
    )
    await ditolak(
      `insert into public.catatan_host (halaqah_id, tentang, penulis, isi)
       values ('${haizum}', '${raka}', '${hanif}', 'Catatan')`,
    )
    await q(
      `insert into public.catatan_host (halaqah_id, tentang, penulis, isi)
       values ('${haizum}', '${raka}', '${fajar}', 'Catatan baru')`,
    )

    await sebagai(umar)
    expect(await q('select isi from public.catatan_host')).toEqual([])
  })

  tes(
    'profil pribadi hanya dibaca pemilik, sesama halaqah hanya melihat nama',
    async () => {
      await sebagai(raka)
      expect(await q('select id from public.profiles')).toEqual([{ id: raka }])
      const nama = await q(
        'select * from public.nama_sesama_halaqah() order by id',
      )
      expect(nama).toEqual([
        { id: hanif, nama: 'Hanif' },
        { id: fajar, nama: 'Fajar' },
        { id: raka, nama: 'Raka' },
      ])
      expect(
        await q(
          `update public.profiles set nama = 'Diubah' where id = '${fajar}' returning id`,
        ),
      ).toEqual([])
      expect(
        await q(
          `update public.profiles set nama = 'Raka baru' where id = '${raka}' returning nama`,
        ),
      ).toEqual([{ nama: 'Raka baru' }])
    },
  )

  tes(
    'halaqah tertutup bisa dicari dan halaqah tersembunyi hanya untuk anggota',
    async () => {
      await q(
        `update public.ruang set tampil = 'tersembunyi' where id = '${id(5)}'`,
      )
      await sebagai(raka)
      expect(
        (await q('select id from public.halaqah order by id')).map((r) => r.id),
      ).toEqual([haizum, rahmah])
      expect(
        (await q('select id from public.ruang order by id')).map((r) => r.id),
      ).toEqual([id(1), id(3)])
      expect(
        await q(
          `select id from public.daftar_amalan where halaqah_id <> '${haizum}'`,
        ),
      ).toEqual([])

      await sebagai(nadia)
      expect(
        await q(`select id from public.halaqah where id = '${azzahra}'`),
      ).toEqual([{ id: azzahra }])
      expect(
        await q(`select id from public.ruang where id = '${id(5)}'`),
      ).toEqual([{ id: id(5) }])
    },
  )

  tes('hanya host yang mengatur halaqah dan amalan', async () => {
    const a = await amalan(haizum)
    await sebagai(raka)
    expect(
      await q(
        `update public.halaqah set boleh_mundur = 0 where id = '${haizum}' returning id`,
      ),
    ).toEqual([])
    expect(
      await q(
        `update public.amalan set nama = 'Diubah' where id = '${a.id}' returning id`,
      ),
    ).toEqual([])
    await ditolak(
      `insert into public.amalan (daftar_id, nama, jenis)
       values ('${a.daftar}', 'Amalan baru', 'satu')`,
    )

    await sebagai(hanif)
    expect(
      await q(
        `update public.halaqah set boleh_mundur = 1 where id = '${haizum}' returning id`,
      ),
    ).toEqual([{ id: haizum }])
    expect(
      await q(
        `update public.ruang set nama = 'Haizum baru' where id = '${id(1)}' returning id`,
      ),
    ).toEqual([{ id: id(1) }])
    expect(
      await q(
        `update public.amalan set aktif = false where id = '${a.id}' returning id`,
      ),
    ).toEqual([{ id: a.id }])
    await ditolak(
      `delete from public.daftar_amalan where halaqah_id = '${haizum}'`,
      /permission denied/,
    )
    await ditolak(
      `delete from public.amalan where id = '${a.id}'`,
      /permission denied/,
    )

    await sebagai(raka)
    expect(
      await q(
        `select nilai::text, status from public.isian where amalan_id = '${a.id}'`,
      ),
    ).toEqual([{ nilai: '1.000', status: 'penuh' }])
  })

  tes('host mengelola amalan tanpa mengubah riwayat isian', async () => {
    const a = await amalan(haizum)
    const kelola = async () =>
      (await q(`select public.kelola_amalan('${haizum}') as d`))[0]?.d as {
        daftar: {
          id: string
          bulanHijriah: number | null
          amalan: { id: string; nama: string; jenis: string }[]
        }[]
      } | null
    const simpan = (daftar: string, amalanId: string | null, isi: object) =>
      `select public.simpan_amalan('${daftar}', ${
        amalanId ? `'${amalanId}'` : 'null'
      }, '${hari}', '${JSON.stringify(isi)}'::jsonb) as id`

    await sebagai(raka)
    expect(await kelola()).toBeNull()
    await ditolak(
      simpan(a.daftar, null, { nama: 'Baru', jenis: 'satu' }),
      /Hanya host/,
    )
    await ditolak(
      `select public.hapus_amalan('${a.id}', '${hari}')`,
      /Hanya host/,
    )
    await sebagai(umar)
    await ditolak(
      `select public.buat_daftar_musiman('${haizum}', 1, 'Muharram', '${hari}')`,
      /Hanya host/,
    )
    await sebagai(null)
    await ditolak(
      `select public.kelola_amalan('${haizum}')`,
      /permission denied/,
    )

    await sebagai(hanif)
    const awal = (await kelola())!
    const harian = awal.daftar[0]!
    expect(harian.bulanHijriah).toBeNull()
    expect(awal.daftar.map((d) => d.bulanHijriah)).toEqual([null, 8, 9])

    // Tambah, ubah di tempat, lalu ganti cara mengisi.
    const baru = String(
      (
        await q(
          simpan(harian.id, null, { nama: 'Dzikir petang', jenis: 'satu' }),
        )
      )[0]?.id,
    )
    expect((await kelola())!.daftar[0]!.amalan.at(-1)?.id).toBe(baru)
    expect(
      await q(simpan(harian.id, baru, { nama: 'Dzikir sore', jenis: 'satu' })),
    ).toEqual([{ id: baru }])
    const ganti = String(
      (
        await q(
          simpan(harian.id, baru, {
            nama: 'Dzikir sore',
            jenis: 'jumlah',
            target: 3,
            satuan: 'kali',
          }),
        )
      )[0]?.id,
    )
    expect(ganti).not.toBe(baru)
    expect((await kelola())!.daftar[0]!.amalan.at(-1)).toMatchObject({
      id: ganti,
      jenis: 'jumlah',
    })
    await ditolak(
      simpan(harian.id, null, { nama: 'A', jenis: 'satu' }),
      /2 sampai 80/,
    )
    await ditolak(
      `select public.simpan_amalan('${harian.id}', null, '${geser(hari, -1)}', '{"nama":"Lama","jenis":"satu"}'::jsonb)`,
      /Hari sudah berganti/,
    )

    // Urutan harus memuat semua amalan yang masih dipakai.
    const ids = (await kelola())!.daftar[0]!.amalan.map((x) => x.id).reverse()
    const sql = (x: string[]) =>
      `select public.urutkan_amalan('${harian.id}', array[${x
        .map((i) => `'${i}'`)
        .join(',')}]::uuid[])`
    await ditolak(sql(ids.slice(1)), /sudah berubah/)
    await q(sql(ids))
    expect((await kelola())!.daftar[0]!.amalan.map((x) => x.id)).toEqual(ids)

    // Amalan yang dihapus hilang dari daftar, isian anggota tetap ada.
    await q(`select public.hapus_amalan('${a.id}', '${hari}')`)
    await ditolak(
      `select public.hapus_amalan('${a.id}', '${hari}')`,
      /sudah dihapus/,
    )
    await sebagai(raka)
    expect(
      await q(
        `select a.aktif, a.selesai::text from public.isian i
         join public.amalan a on a.id = i.amalan_id where a.id = '${a.id}'`,
      ),
    ).toEqual([{ aktif: false, selesai: hari }])
  })

  tes('daftar musiman disalin, dihapus, dan bisa dibuat lagi', async () => {
    await sebagai(hanif)
    const buat = (bulan: number) =>
      `select public.buat_daftar_musiman('${haizum}', ${bulan}, 'Daftar', '${hari}') as id`
    const jumlah = async (daftar: string) =>
      (
        await q(
          `select count(*)::int as n from public.amalan where daftar_id = '${daftar}' and aktif`,
        )
      )[0]?.n
    const harian = String(
      (
        await q(
          `select id from public.daftar_amalan where halaqah_id = '${haizum}' and bulan_hijriah is null`,
        )
      )[0]?.id,
    )

    const satu = String((await q(buat(1)))[0]?.id)
    expect(await jumlah(satu)).toBe(await jumlah(harian))
    await ditolak(buat(1), /sudah punya daftar/)
    await ditolak(buat(13), /Bulan belum benar/)
    await ditolak(
      `select public.hapus_daftar_musiman('${harian}', '${hari}')`,
      /Daftar harian tidak boleh dihapus/,
    )

    await q(`select public.hapus_daftar_musiman('${satu}', '${hari}')`)
    await ditolak(
      `select public.simpan_amalan('${satu}', null, '${hari}', '{"nama":"Baru","jenis":"satu"}'::jsonb)`,
      /sudah dihapus/,
    )
    const dua = String((await q(buat(1)))[0]?.id)
    expect(dua).not.toBe(satu)

    // Salinan halaqah tidak membawa daftar yang sudah dihapus.
    const salinan = String(
      (
        await q(
          `select public.buat_halaqah('{"nama":"Salinan","untuk":"ikhwan","awal":"salin:${haizum}"}'::jsonb) as id`,
        )
      )[0]?.id,
    )
    expect(
      await q(
        `select count(*)::int as n from public.daftar_amalan where halaqah_id = '${salinan}'`,
      ),
    ).toEqual([{ n: 4 }])
  })

  tes('undangan hanya dibaca host dan tautan aktif bisa dibuka', async () => {
    await sebagai(raka)
    expect(await q('select id from public.undangan')).toEqual([])
    await ditolak(
      `insert into public.undangan (halaqah_id, token, peran, dibuat_oleh)
       values ('${haizum}', 'undangan-dibuat-anggota', 'host', '${raka}')`,
    )

    await sebagai(hanif)
    expect((await q('select id from public.undangan')).length).toBe(2)

    await sebagai(null)
    expect(
      await q(
        "select nama from public.undangan_dari_token('undangan-aktif-untuk-tes')",
      ),
    ).toEqual([{ nama: 'Haizum' }])
    expect(
      await q(
        "select nama from public.undangan_dari_token('undangan-mati-untuk-tes')",
      ),
    ).toEqual([])
  })

  tes(
    'pemohon membuat dan membatalkan permintaan, host memutuskan',
    async () => {
      await sebagai(raka)
      expect(await q('select id from public.permintaan_gabung')).toEqual([])

      await sebagai(baru)
      expect(
        await q(
          `update public.permintaan_gabung set status = 'dibatalkan'
         where profile_id = '${baru}' returning status`,
        ),
      ).toEqual([{ status: 'dibatalkan' }])
      await ditolak(
        `insert into public.permintaan_gabung (halaqah_id, profile_id, status)
       values ('${rahmah}', '${baru}', 'diterima')`,
      )
      await q(
        `insert into public.permintaan_gabung (halaqah_id, profile_id)
       values ('${haizum}', '${baru}')`,
      )
      await ditolak(
        `update public.permintaan_gabung set status = 'diterima'
       where profile_id = '${baru}' and status = 'menunggu'`,
      )

      await sebagai(hanif)
      expect(
        await q(
          `update public.permintaan_gabung set status = 'diterima', diputus_oleh = '${hanif}'
         where profile_id = '${baru}' and status = 'menunggu' returning status`,
        ),
      ).toEqual([{ status: 'diterima' }])
    },
  )

  tes('anggota bisa keluar dan tetap menyimpan isiannya', async () => {
    const a = await amalan(haizum)
    await sebagai(raka)
    expect(
      await q(
        `update public.keanggotaan set status = 'keluar'
         where halaqah_id = '${haizum}' and profile_id = '${raka}'
         returning status`,
      ),
    ).toEqual([{ status: 'keluar' }])
    expect(
      await q(
        `select id from public.daftar_amalan where halaqah_id = '${haizum}'`,
      ),
    ).toEqual([])
    expect((await q('select id from public.isian')).length).toBe(1)
    await ditolak(tambahIsian(haizum, raka, a.id, geser(hari, -1)))
    await ditolak(
      `update public.keanggotaan set status = 'aktif'
       where halaqah_id = '${haizum}' and profile_id = '${raka}'`,
      /row-level security|Kamu hanya bisa keluar/,
    )
  })

  tes(
    'keanggotaan mengikuti jenis akun dan halaqah campur menerima semua',
    async () => {
      await sebagai(hanif)
      await ditolak(
        `insert into public.keanggotaan (halaqah_id, profile_id, peran, ikut_mengisi)
       values ('${haizum}', '${nadia}', 'anggota', true)`,
        /Jenis akun tidak sesuai/,
      )
      await ditolak(
        `update public.halaqah set untuk = 'akhwat' where id = '${haizum}'`,
        /Untuk tidak bisa diubah/,
      )

      await sebagai(raka)
      await ditolak(
        `update public.profiles set jenis = 'akhwat' where id = '${raka}'`,
        /Jenis tidak bisa diubah/,
      )

      await sebagai(hanif)
      await q(
        `update public.halaqah set untuk = 'campur' where id = '${haizum}'`,
      )
      await q(
        `insert into public.keanggotaan (halaqah_id, profile_id, peran, ikut_mengisi)
       values ('${haizum}', '${nadia}', 'anggota', true)`,
      )

      await sebagai(raka)
      expect(
        await q(
          `update public.profiles set jenis = 'akhwat' where id = '${raka}' returning jenis`,
        ),
      ).toEqual([{ jenis: 'akhwat' }])
    },
  )

  tes('isian mengikuti batas isi mundur halaqah', async () => {
    const a = await amalan(haizum)
    await sebagai(raka)
    await q(tambahIsian(haizum, raka, a.id, geser(hari, -2)))
    await ditolak(tambahIsian(haizum, raka, a.id, geser(hari, -3)), /terkunci/)
    await ditolak(tambahIsian(haizum, raka, a.id, geser(hari, 2)), /terkunci/)
  })
  tes('membuat halaqah dengan contoh, salinan, dan daftar kosong', async () => {
    await sebagai(baru)
    const buat = async (awal: string, tampil = 'tertutup') => {
      const hasil = await koneksi().unsafe(
        'select public.buat_halaqah($1::text::jsonb) as id',
        [
          JSON.stringify({
            nama: 'Al-Fajr',
            untuk: 'ikhwan',
            tampil,
            awal,
            ikutMengisi: true,
            sebutan: 'PJ',
            daftar: contohIkhwan,
          }),
        ],
      )
      return String(hasil[0]?.id)
    }

    const pertama = await buat('contoh')
    const salinan = await buat(`salin:${pertama}`, 'tersembunyi')
    const kosong = await buat('kosong')

    await ditolak(
      `select public.buat_halaqah('{"nama":"Salah","untuk":"akhwat"}'::jsonb)`,
      /tidak sesuai/,
    )
    await ditolak(
      `select public.buat_halaqah('{"nama":"Salin","untuk":"ikhwan","awal":"salin:${haizum}"}'::jsonb)`,
      /hanya bisa menyalin/i,
    )

    const saya = await q('select public.daftar_halaqah_saya() as d')
    expect((saya[0]?.d as unknown[]).length).toBe(3)

    await sebagai('admin')
    const hitung = await q(`
      select d.halaqah_id, count(a.id)::int as n
      from public.daftar_amalan d
      left join public.amalan a on a.daftar_id = d.id
      where d.halaqah_id in ('${pertama}', '${salinan}', '${kosong}')
      group by d.halaqah_id
    `)
    const peta = new Map(hitung.map((r) => [String(r.halaqah_id), Number(r.n)]))
    const total = contohIkhwan.reduce((n, d) => n + d.amalan.length, 0)
    expect(peta.get(pertama)).toBe(total)
    expect(peta.get(salinan)).toBe(total)
    expect(peta.get(kosong)).toBe(0)

    await sebagai(hanif)
    const hasilCari = await q("select public.cari_halaqah('Al-Fajr') as d")
    expect(
      (hasilCari[0]?.d as { id: string }[]).map((h) => h.id).sort(),
    ).toEqual([pertama, kosong].sort())
    expect(
      await q(`select public.detail_halaqah('${salinan}', '${hari}') as d`),
    ).toEqual([{ d: null }])
  })

  tes('pencarian dan detail mengikuti jenis akun dan peran', async () => {
    await sebagai(baru)
    const ikhwan = await q("select public.cari_halaqah('') as d")
    const namaIkhwan = (ikhwan[0]?.d as { nama: string }[]).map((h) => h.nama)
    expect(namaIkhwan).toContain('Haizum')
    expect(namaIkhwan).not.toContain('Az-Zahra')
    expect(
      await q(`select public.detail_halaqah('${azzahra}', '${hari}') as d`),
    ).toEqual([{ d: null }])

    await sebagai(nadia)
    const akhwat = await q("select public.cari_halaqah('') as d")
    const namaAkhwat = (akhwat[0]?.d as { nama: string }[]).map((h) => h.nama)
    expect(namaAkhwat).not.toContain('Haizum')

    await sebagai(raka)
    const anggota = (
      await q(`select public.detail_halaqah('${haizum}', '${hari}') as d`)
    )[0]?.d as Record<string, unknown>
    expect(anggota.anggotaSaya).toBe(true)
    expect(anggota).not.toHaveProperty('untuk')
    expect(anggota).not.toHaveProperty('undangan')
    expect(anggota).not.toHaveProperty('permintaan')
    expect(anggota.sudahIsi).toBe(2)

    await sebagai(hanif)
    const daftarHost = (await q('select public.daftar_halaqah_saya() as d'))[0]
      ?.d as { id: string; jumlahPermintaan?: number }[]
    expect(
      daftarHost.find((h) => h.id === haizum)?.jumlahPermintaan,
    ).toBeGreaterThan(0)
    const host = (
      await q(`select public.detail_halaqah('${haizum}', '${hari}') as d`)
    )[0]?.d as Record<string, unknown>
    expect(host.hostSaya).toBe(true)
    expect(host.untuk).toBe('ikhwan')
    expect((host.permintaan as unknown[]).length).toBe(1)
  })

  tes(
    'permintaan bergabung bisa dibatalkan, ditolak, dan diterima',
    async () => {
      await sebagai(baru)
      const awal = (await q('select public.permintaan_saya() as d'))[0]?.d as {
        permintaanId: string
      }[]
      expect(awal.length).toBe(1)
      await q(`select public.batalkan_permintaan('${awal[0]?.permintaanId}')`)

      const minta = async () =>
        String(
          (
            await q(
              `select public.minta_gabung('${haizum}', 'Assalamualaikum') as id`,
            )
          )[0]?.id,
        )

      const ditolakId = await minta()
      await ditolak(
        `select public.minta_gabung('${haizum}', '')`,
        /masih menunggu/,
      )
      await ditolak(
        `select public.putuskan_permintaan('${ditolakId}', true)`,
        /Hanya host/,
      )
      await sebagai(hanif)
      await q(`select public.putuskan_permintaan('${ditolakId}', false)`)

      await sebagai(baru)
      const diterima = await minta()
      await sebagai(hanif)
      await q(`select public.putuskan_permintaan('${diterima}', true)`)
      const kabar = (
        await q(`select public.kabar_diterima('${diterima}') as d`)
      )[0]?.d as { email: string; halaqahId: string }
      expect(kabar.email).toBe('baru@contoh.com')
      expect(kabar.halaqahId).toBe(haizum)
      await ditolak(
        `select public.kabar_diterima('${ditolakId}')`,
        /belum diterima/,
      )

      await sebagai(baru)
      await ditolak(`select public.kabar_diterima('${diterima}')`, /Hanya host/)
      expect(
        await q(`select public.is_anggota('${haizum}') as anggota`),
      ).toEqual([{ anggota: true }])
      await q(`select public.keluar_halaqah('${haizum}')`)
      expect(
        await q(`select public.is_anggota('${haizum}') as anggota`),
      ).toEqual([{ anggota: false }])
    },
  )

  tes('undangan menggabungkan anggota dan host sampai dimatikan', async () => {
    await sebagai(raka)
    await ditolak(
      `select public.buat_undangan('${haizum}', 'anggota')`,
      /Hanya host/,
    )

    await sebagai(hanif)
    const anggota = String(
      (await q(`select public.buat_undangan('${haizum}', 'anggota') as t`))[0]
        ?.t,
    )
    const host = String(
      (await q(`select public.buat_undangan('${haizum}', 'host') as t`))[0]?.t,
    )

    await sebagai(null)
    const lihat = (
      await q(`select public.lihat_undangan('${anggota}') as d`)
    )[0]?.d as Record<string, unknown>
    expect(lihat.nama).toBe('Haizum')
    expect(lihat).not.toHaveProperty('untuk')
    await ditolak(
      `select public.gabung_undangan('${anggota}')`,
      /permission denied/,
    )

    await sebagai(nadia)
    await ditolak(`select public.gabung_undangan('${anggota}')`, /tidak sesuai/)

    await sebagai(baru)
    await q(`select public.gabung_undangan('${anggota}')`)
    expect(await q(`select public.is_anggota('${haizum}') as anggota`)).toEqual(
      [{ anggota: true }],
    )
    await q(`select public.gabung_undangan('${host}')`)
    expect(await q(`select public.is_host('${haizum}') as host`)).toEqual([
      { host: true },
    ])
    await q(`select public.keluar_halaqah('${haizum}')`)
    await q(`select public.gabung_undangan('${anggota}')`)

    await sebagai(hanif)
    const daftar = (
      await q(`select public.detail_halaqah('${haizum}', '${hari}') as d`)
    )[0]?.d as { undangan: { id: string; token: string }[] }
    const mati = daftar.undangan.find((u) => u.token === anggota)
    await q(`select public.matikan_undangan('${mati?.id}')`)

    await sebagai(baru)
    expect(await q(`select public.lihat_undangan('${anggota}') as d`)).toEqual([
      { d: null },
    ])
    await ditolak(
      `select public.gabung_undangan('${anggota}')`,
      /tidak berlaku/,
    )
  })

  tes(
    'pengingat email hanya diatur pemilik dan dijalankan penjadwal',
    async () => {
      const rahasia = 'rahasia-pengingat-untuk-pengujian-123456'
      await sebagai('admin')
      await q(`
      insert into public.pengingat_rahasia (id, hash)
      values (true, encode(sha256(convert_to('${rahasia}', 'UTF8')), 'hex'));
      update auth.users
      set email = 'raka@contoh.com', email_confirmed_at = now()
      where id = '${raka}';
      update auth.users
      set email = 'fajar@contoh.com', email_confirmed_at = now()
      where id = '${fajar}';
    `)

      await sebagai(raka)
      await q('select public.atur_pengingat_email(true)')
      expect(
        await q('select profile_id, aktif from public.pengingat_email'),
      ).toEqual([{ profile_id: raka, aktif: true }])
      expect(await q('select public.minta_uji_pengingat() as ok')).toEqual([
        { ok: true },
      ])
      expect(await q('select public.minta_uji_pengingat() as ok')).toEqual([
        { ok: false },
      ])
      await ditolak(
        `insert into public.pengingat_email (profile_id, aktif) values ('${fajar}', true)`,
      )
      await ditolak(
        `update public.pengingat_email set uji_terakhir = null where profile_id = '${raka}'`,
      )
      await ditolak('select * from public.pengingat_rahasia')
      await ditolak('select * from public.pengiriman_pengingat')
      await ditolak(
        `select public.kandidat_pengingat('${rahasia}')`,
        /permission denied/,
      )

      await sebagai(fajar)
      expect(
        await q('select profile_id, aktif from public.pengingat_email'),
      ).toEqual([])

      await sebagai(null)
      await ditolak(
        `select public.kandidat_pengingat('${'x'.repeat(40)}')`,
        /Akses pengingat ditolak/,
      )
      const hasil = await q(
        `select public.kandidat_pengingat('${rahasia}') as d`,
      )
      const daftar = hasil[0]?.d as {
        profileId: string
        email: string
        halaqahId: string
      }[]
      expect(daftar.length).toBeGreaterThan(0)
      expect(daftar.every((d) => d.profileId === raka)).toBe(true)
      expect(daftar[0]?.email).toBe('raka@contoh.com')

      const klaim = async (tanggal: string, batas = 60) =>
        (
          await q(
            `select public.klaim_pengingat('${rahasia}', '${raka}', '${haizum}', '${tanggal}', ${batas}) as ok`,
          )
        )[0]?.ok

      // Hari ini Raka sudah mengisi dan menandai udzur.
      expect(await klaim(hari)).toBe(false)
      const besok = geser(hari, 1)
      expect(await klaim(besok, 0)).toBe(false)
      expect(await klaim(besok)).toBe(true)
      expect(await klaim(besok)).toBe(false)

      await q(
        `select public.selesai_pengingat('${rahasia}', '${raka}', '${haizum}', '${besok}', false)`,
      )
      expect(await klaim(besok)).toBe(true)
      await q(
        `select public.selesai_pengingat('${rahasia}', '${raka}', '${haizum}', '${besok}', true)`,
      )
      expect(await klaim(besok)).toBe(false)

      await sebagai(raka)
      await q('select public.atur_pengingat_email(false)')
      await sebagai(null)
      expect(
        await q(`select public.kandidat_pengingat('${rahasia}') as d`),
      ).toEqual([{ d: [] }])
      expect(await klaim(geser(hari, -1))).toBe(false)
    },
  )

  tes('pengaturan halaqah hanya diubah host', async () => {
    const baca = async (hid = haizum) =>
      (await q(`select public.pengaturan_halaqah('${hid}') as d`))[0]
        ?.d as Record<string, unknown> | null
    const atur = (p: Baris, hid = haizum) =>
      `select public.atur_halaqah('${hid}', '${JSON.stringify(p)}')`

    await sebagai(raka)
    expect(await baca()).toBeNull()
    await ditolak(atur({ nama: 'Diubah' }), /Hanya host/)
    await ditolak(
      `select public.atur_peran_saya('${haizum}', '{"sebutan":"PJ"}')`,
      /Hanya host/,
    )
    await sebagai(null)
    await ditolak(atur({ nama: 'Diubah' }), /permission denied/)

    await sebagai(hanif)
    expect(await baca(azzahra)).toBeNull()
    await ditolak(atur({ nama: 'Diubah' }, azzahra), /Hanya host/)
    const awal = await baca()
    await q(atur({ awalBulan: { kunci: '1448-09', geser: 1 }, bolehMundur: 0 }))
    await q(atur({ awalBulan: { kunci: '1448-10', geser: -1 } }))
    // Kunci yang tidak dikirim tetap.
    expect(await baca()).toEqual({
      ...awal,
      geserBulan: { '1448-09': 1, '1448-10': -1 },
      bolehMundur: 0,
    })
    await q(atur({ awalBulan: { kunci: '1448-10', geser: 0 } }))
    await q(
      atur({
        nama: ' Haizum Baru ',
        lokasi: 'Makassar',
        jadwal: '',
        tampil: 'tersembunyi',
        acuan: 'muhammadiyah',
        lat: -5.1477,
        lng: 119.4327,
        zonaWaktu: 'Asia/Makassar',
      }),
    )
    expect(await baca()).toMatchObject({
      nama: 'Haizum Baru',
      lokasi: 'Makassar',
      jadwal: '',
      tempat: awal?.tempat,
      tampil: 'tersembunyi',
      acuan: 'muhammadiyah',
      zonaWaktu: 'Asia/Makassar',
      geserBulan: { '1448-09': 1 },
    })

    await ditolak(atur({ nama: 'A' }), /2 sampai 80/)
    await ditolak(
      atur({ awalBulan: { kunci: '1448-09', geser: 3 } }),
      /Awal bulan belum benar/,
    )
    await ditolak(
      atur({ awalBulan: { kunci: '1448-13', geser: 1 } }),
      /Awal bulan belum benar/,
    )
    await ditolak(atur({ awalBulan: null }), /Awal bulan belum benar/)
    await ditolak(atur({ bolehMundur: 4 }), /paling lama 3 hari/)
    await ditolak(atur({ acuan: 'lain' }), /Acuan kalender/)
    await ditolak(atur({ untuk: null }), /Pilih ikhwan/)
    await ditolak(
      atur({ lat: 1, lng: 1, zonaWaktu: 'Asia/TidakAda' }),
      /Kota belum benar/,
    )
    await ditolak(atur({ zonaWaktu: 'Asia/Jakarta' }), /Kota belum benar/)

    // Untuk terkunci selama ada anggota yang tidak sesuai.
    await ditolak(atur({ untuk: 'akhwat' }), /tidak sesuai/)
    await q(atur({ untuk: 'campur' }))
    const kode = String(
      (await q(`select public.buat_undangan('${haizum}', 'anggota') as t`))[0]
        ?.t,
    )
    await sebagai(nadia)
    await q(`select public.gabung_undangan('${kode}')`)
    await sebagai(hanif)
    await ditolak(atur({ untuk: 'ikhwan' }), /tidak sesuai/)

    await q(
      `select public.atur_peran_saya('${haizum}', '{"sebutan":"Koordinator","ikutMengisi":true}')`,
    )
    await q(
      `select public.atur_peran_saya('${haizum}', '{"ikutMengisi":false}')`,
    )
    expect(await baca()).toMatchObject({
      sebutan: 'Koordinator',
      ikutMengisi: false,
    })
    await ditolak(
      `select public.atur_peran_saya('${haizum}', '{"sebutan":"${'x'.repeat(41)}"}')`,
      /terlalu panjang/,
    )
    // Peran host lain tidak ikut berubah.
    expect(
      await q(
        `select sebutan from public.keanggotaan where halaqah_id = '${haizum}' and profile_id = '${fajar}'`,
      ),
    ).toEqual([{ sebutan: 'PJ' }])
  })

  tes('host terakhir tidak bisa keluar', async () => {
    await sebagai(hanif)
    await q(`select public.keluar_halaqah('${haizum}')`)
    await sebagai(fajar)
    await ditolak(
      `select public.keluar_halaqah('${haizum}')`,
      /membutuhkan host/,
    )
  })
})
