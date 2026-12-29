import type { AmalanContoh } from '@/lib/domain/types'
import {
  idAmalan,
  idDaftar,
  seedHalaqah,
  type AnggotaSeed,
} from './seed-halaqah'

function kutip(nilai: string): string {
  return `'${nilai.replaceAll("'", "''")}'`
}

function json(nilai: unknown): string {
  return `${kutip(JSON.stringify(nilai))}::jsonb`
}

function sqlAmalan(
  daftarId: string,
  amalanId: string,
  urutan: number,
  item: AmalanContoh,
): string {
  return `insert into public.amalan (
  id, daftar_id, urutan, nama, jenis, tanda, keterangan, gugur_saat_udzur,
  target_sepekan, target, satuan, pilihan, bagian, aktif
) values (
  ${kutip(amalanId)}, ${kutip(daftarId)}, ${urutan}, ${kutip(item.nama)},
  ${kutip(item.jenis)}, ${item.tanda ? kutip(item.tanda) : 'null'},
  ${kutip(item.keterangan ?? '')}, ${item.gugurSaatUdzur},
  ${item.targetSepekan ?? 'null'}, ${item.target ?? 'null'},
  ${item.satuan ? kutip(item.satuan) : 'null'},
  ${json(item.pilihan ?? [])}, ${json(item.bagian ?? [])}, true
) on conflict (id) do nothing;`
}

function sqlAuth(anggota: AnggotaSeed): string {
  return `insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) values (
  '00000000-0000-0000-0000-000000000000',
  ${kutip(anggota.id)},
  'authenticated',
  'authenticated',
  ${kutip(anggota.email)},
  crypt('seed-serambi', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  ${json({ nama: anggota.nama, jenis: anggota.jenis })},
  now(),
  now(),
  '', '', '', ''
) on conflict (id) do nothing;

insert into auth.identities (
  id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
) values (
  ${kutip(anggota.id)},
  ${kutip(anggota.id)},
  ${json({ sub: anggota.id, email: anggota.email })},
  'email',
  ${kutip(anggota.id)},
  now(),
  now(),
  now()
) on conflict (provider, provider_id) do nothing;`
}

export function buatSqlSeed(): string {
  const bagian: string[] = [
    '-- Seed Haizum, Ar-Rahmah, Az-Zahra. Jalankan sebagai postgres setelah migrasi.',
    'create extension if not exists pgcrypto;',
  ]

  const sudah = new Set<string>()
  for (const halaqah of seedHalaqah) {
    for (const anggota of halaqah.anggota) {
      if (sudah.has(anggota.id)) continue
      sudah.add(anggota.id)
      bagian.push(sqlAuth(anggota))
      bagian.push(`insert into public.profiles (id, nama, jenis)
values (${kutip(anggota.id)}, ${kutip(anggota.nama)}, ${kutip(anggota.jenis)})
on conflict (id) do update set nama = excluded.nama, jenis = excluded.jenis;`)
    }
  }

  seedHalaqah.forEach((halaqah, halaqahKe) => {
    const host = halaqah.anggota.find((a) => a.peran === 'host')
    if (!host) throw new Error(`Host seed ${halaqah.nama} tidak ada`)

    bagian.push(`insert into public.ruang (
  id, jenis, nama, slug, lokasi, deskripsi, tampil, palet, dibuat_oleh
) values (
  ${kutip(halaqah.ruangId)}, 'komunitas', ${kutip(halaqah.nama)}, ${kutip(halaqah.slug)},
  ${kutip(halaqah.lokasi)}, ${kutip(halaqah.deskripsi)}, ${kutip(halaqah.tampil)},
  ${kutip(halaqah.palet)}, ${kutip(host.id)}
) on conflict (id) do nothing;`)

    bagian.push(`insert into public.halaqah (
  id, ruang_id, untuk, jadwal, tempat, lat, lng, boleh_mundur, pengingat
) values (
  ${kutip(halaqah.halaqahId)}, ${kutip(halaqah.ruangId)}, ${kutip(halaqah.untuk)},
  ${kutip(halaqah.jadwal)}, ${kutip(halaqah.tempat)}, ${halaqah.lat}, ${halaqah.lng},
  ${halaqah.bolehMundur}, ${kutip(halaqah.pengingat)}
) on conflict (id) do nothing;`)

    for (const anggota of halaqah.anggota) {
      bagian.push(`insert into public.keanggotaan (
  halaqah_id, profile_id, peran, ikut_mengisi, sebutan, status
) values (
  ${kutip(halaqah.halaqahId)}, ${kutip(anggota.id)}, ${kutip(anggota.peran)},
  ${anggota.ikutMengisi}, ${anggota.sebutan ? kutip(anggota.sebutan) : 'null'}, 'aktif'
) on conflict (halaqah_id, profile_id) do nothing;`)
    }

    halaqah.daftar.forEach((daftar, daftarKe) => {
      const daftarId = idDaftar(halaqahKe + 1, daftarKe + 1)
      bagian.push(`insert into public.daftar_amalan (
  id, halaqah_id, nama, bulan_hijriah, urutan
) values (
  ${kutip(daftarId)}, ${kutip(halaqah.halaqahId)}, ${kutip(daftar.nama)},
  ${daftar.bulanHijriah ?? 'null'}, ${daftarKe}
) on conflict (id) do nothing;`)

      daftar.amalan.forEach((item, amalanKe) => {
        bagian.push(
          sqlAmalan(
            daftarId,
            idAmalan(halaqahKe + 1, daftarKe + 1, amalanKe + 1),
            amalanKe,
            item,
          ),
        )
      })
    })
  })

  return `${bagian.join('\n\n')}\n`
}
