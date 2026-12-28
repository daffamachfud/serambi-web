'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Group } from '@/components/ui/Group'
import { tambahCatatan } from '@/server/actions/catatan'
import { useAksi } from './useAksi'

export function CatatanAnggota({
  halaqahId,
  halaqah,
  orang,
  catatan,
}: {
  halaqahId: string
  halaqah: string
  orang: { id: string; nama: string }
  catatan: { id: string; isi: string; keterangan: string }[]
}) {
  const { pending, pesan, jalankan } = useAksi()
  const [isi, setIsi] = useState('')

  return (
    <section className="flex flex-col gap-3">
      <Group
        judul="Catatan host"
        catatan={`Terbaca oleh semua host ${halaqah}. ${orang.nama} tidak bisa membacanya.`}
      >
        {catatan.map((c) => (
          <div key={c.id} className="border-b border-garis px-4 py-3">
            <p className="bd break-words whitespace-pre-wrap">{c.isi}</p>
            <p className="fn mt-1 text-sek">{c.keterangan}</p>
          </div>
        ))}
        <textarea
          aria-label="Catatan baru"
          value={isi}
          onChange={(e) => setIsi(e.target.value)}
          placeholder="Tulis catatan baru"
          maxLength={1000}
          rows={3}
          className="bd block w-full resize-none bg-transparent px-4 py-3 text-teks outline-none placeholder:text-ter"
        />
      </Group>
      {isi.trim() ? (
        <Button
          varian="sekunder"
          disabled={pending}
          onClick={() =>
            jalankan(
              () => tambahCatatan({ halaqahId, tentang: orang.id, isi }),
              () => setIsi(''),
            )
          }
        >
          {pending ? 'Menyimpan' : 'Simpan catatan'}
        </Button>
      ) : null}
      {pesan ? (
        <p role="alert" className="sh px-4 text-merah">
          {pesan}
        </p>
      ) : null}
    </section>
  )
}
