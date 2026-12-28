import {
  boolean,
  date,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  smallint,
  text,
  time,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'

export const profiles = pgTable('profiles', {
  id: uuid('id').primaryKey(),
  nama: text('nama').notNull(),
  jenis: text('jenis').notNull(),
  noWa: text('no_wa'),
  dibuatPada: timestamp('dibuat_pada', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const ruang = pgTable('ruang', {
  id: uuid('id').primaryKey().defaultRandom(),
  jenis: text('jenis').notNull(),
  nama: text('nama').notNull(),
  slug: text('slug').notNull().unique(),
  lokasi: text('lokasi').notNull().default(''),
  deskripsi: text('deskripsi').notNull().default(''),
  tampil: text('tampil').notNull(),
  palet: text('palet').notNull().default('navy'),
  dibuatOleh: uuid('dibuat_oleh')
    .notNull()
    .references(() => profiles.id),
  dibuatPada: timestamp('dibuat_pada', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const halaqah = pgTable('halaqah', {
  id: uuid('id').primaryKey().defaultRandom(),
  ruangId: uuid('ruang_id')
    .notNull()
    .unique()
    .references(() => ruang.id),
  untuk: text('untuk').notNull(),
  jadwal: text('jadwal').notNull().default(''),
  tempat: text('tempat').notNull().default(''),
  acuanKalender: text('acuan_kalender').notNull().default('pemerintah_ri'),
  geserBulan: jsonb('geser_bulan').notNull().default({}),
  lat: numeric('lat').notNull(),
  lng: numeric('lng').notNull(),
  zonaWaktu: text('zona_waktu').notNull().default('Asia/Jakarta'),
  bolehMundur: smallint('boleh_mundur').notNull().default(2),
  pengingat: time('pengingat').notNull().default('21:00'),
  dibuatPada: timestamp('dibuat_pada', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const keanggotaan = pgTable(
  'keanggotaan',
  {
    halaqahId: uuid('halaqah_id')
      .notNull()
      .references(() => halaqah.id),
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id),
    peran: text('peran').notNull(),
    ikutMengisi: boolean('ikut_mengisi').notNull(),
    sebutan: text('sebutan'),
    status: text('status').notNull().default('aktif'),
    bergabungPada: timestamp('bergabung_pada', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (tabel) => [primaryKey({ columns: [tabel.halaqahId, tabel.profileId] })],
)

export const permintaanGabung = pgTable('permintaan_gabung', {
  id: uuid('id').primaryKey().defaultRandom(),
  halaqahId: uuid('halaqah_id')
    .notNull()
    .references(() => halaqah.id),
  profileId: uuid('profile_id')
    .notNull()
    .references(() => profiles.id),
  pesan: text('pesan').notNull().default(''),
  status: text('status').notNull().default('menunggu'),
  diputusOleh: uuid('diputus_oleh').references(() => profiles.id),
  dibuatPada: timestamp('dibuat_pada', { withTimezone: true })
    .notNull()
    .defaultNow(),
  diputusPada: timestamp('diputus_pada', { withTimezone: true }),
})

export const undangan = pgTable('undangan', {
  id: uuid('id').primaryKey().defaultRandom(),
  halaqahId: uuid('halaqah_id')
    .notNull()
    .references(() => halaqah.id),
  token: text('token').notNull().unique(),
  peran: text('peran').notNull(),
  sebutan: text('sebutan'),
  aktif: boolean('aktif').notNull().default(true),
  dibuatOleh: uuid('dibuat_oleh')
    .notNull()
    .references(() => profiles.id),
  dibuatPada: timestamp('dibuat_pada', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const daftarAmalan = pgTable('daftar_amalan', {
  id: uuid('id').primaryKey().defaultRandom(),
  halaqahId: uuid('halaqah_id')
    .notNull()
    .references(() => halaqah.id),
  nama: text('nama').notNull(),
  bulanHijriah: smallint('bulan_hijriah'),
  urutan: smallint('urutan').notNull().default(0),
  mulai: date('mulai'),
  selesai: date('selesai'),
})

export const amalan = pgTable('amalan', {
  id: uuid('id').primaryKey().defaultRandom(),
  daftarId: uuid('daftar_id')
    .notNull()
    .references(() => daftarAmalan.id),
  urutan: smallint('urutan').notNull().default(0),
  nama: text('nama').notNull(),
  jenis: text('jenis').notNull(),
  tanda: text('tanda'),
  keterangan: text('keterangan').notNull().default(''),
  gugurSaatUdzur: boolean('gugur_saat_udzur').notNull().default(false),
  targetSepekan: smallint('target_sepekan'),
  target: numeric('target'),
  satuan: text('satuan'),
  pilihan: jsonb('pilihan').notNull().default([]),
  bagian: jsonb('bagian').notNull().default([]),
  aktif: boolean('aktif').notNull().default(true),
  mulai: date('mulai'),
  selesai: date('selesai'),
})

export const isian = pgTable(
  'isian',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    halaqahId: uuid('halaqah_id')
      .notNull()
      .references(() => halaqah.id),
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id),
    amalanId: uuid('amalan_id')
      .notNull()
      .references(() => amalan.id),
    hari: date('hari').notNull(),
    kode: jsonb('kode').notNull(),
    nilai: numeric('nilai', { precision: 4, scale: 3 }).notNull(),
    status: text('status').notNull(),
    plus: boolean('plus').notNull().default(false),
    jumlah: numeric('jumlah'),
    diubahPada: timestamp('diubah_pada', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (tabel) => [unique().on(tabel.profileId, tabel.amalanId, tabel.hari)],
)

export const isianPeriode = pgTable(
  'isian_periode',
  {
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id),
    amalanId: uuid('amalan_id')
      .notNull()
      .references(() => amalan.id),
    kunci: text('kunci').notNull(),
    angka: numeric('angka').notNull(),
    diubahPada: timestamp('diubah_pada', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (tabel) => [
    primaryKey({ columns: [tabel.profileId, tabel.amalanId, tabel.kunci] }),
  ],
)

export const udzur = pgTable(
  'udzur',
  {
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id),
    hari: date('hari').notNull(),
  },
  (tabel) => [primaryKey({ columns: [tabel.profileId, tabel.hari] })],
)

export const catatanHost = pgTable('catatan_host', {
  id: uuid('id').primaryKey().defaultRandom(),
  halaqahId: uuid('halaqah_id')
    .notNull()
    .references(() => halaqah.id),
  tentang: uuid('tentang')
    .notNull()
    .references(() => profiles.id),
  penulis: uuid('penulis')
    .notNull()
    .references(() => profiles.id),
  isi: text('isi').notNull(),
  dibuatPada: timestamp('dibuat_pada', { withTimezone: true })
    .notNull()
    .defaultNow(),
})

export const pengingatEmail = pgTable('pengingat_email', {
  profileId: uuid('profile_id')
    .primaryKey()
    .references(() => profiles.id, { onDelete: 'cascade' }),
  aktif: boolean('aktif').notNull().default(false),
  diubahPada: timestamp('diubah_pada', { withTimezone: true })
    .notNull()
    .defaultNow(),
  ujiTerakhir: timestamp('uji_terakhir', { withTimezone: true }),
})

export const pengirimanPengingat = pgTable(
  'pengiriman_pengingat',
  {
    profileId: uuid('profile_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    halaqahId: uuid('halaqah_id')
      .notNull()
      .references(() => halaqah.id, { onDelete: 'cascade' }),
    hari: date('hari').notNull(),
    status: text('status').notNull(),
    percobaan: smallint('percobaan').notNull().default(1),
    dibuatPada: timestamp('dibuat_pada', { withTimezone: true })
      .notNull()
      .defaultNow(),
    diubahPada: timestamp('diubah_pada', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (tabel) => [
    primaryKey({ columns: [tabel.profileId, tabel.halaqahId, tabel.hari] }),
  ],
)

export const pengingatRahasia = pgTable('pengingat_rahasia', {
  id: boolean('id').primaryKey().default(true),
  hash: text('hash').notNull(),
})
