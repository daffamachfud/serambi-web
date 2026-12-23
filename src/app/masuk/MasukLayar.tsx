'use client'

import { Button } from '@/components/ui/Button'
import { TombolGoogle } from '@/components/ui/TombolGoogle'
import { useToast } from '@/components/ui/Toast'

export function MasukLayar() {
  const { tampilkan } = useToast()

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-between px-4 py-10">
      <div className="pt-10">
        <p className="fn text-sek">Serambi</p>
        <h1 className="lt mt-3">Halaqah yang tenang</h1>
        <p className="co mt-3 text-sek">
          Isi amalan harian bersama halaqahmu. Login menyusul di tahap
          berikutnya.
        </p>
      </div>
      <div className="flex flex-col gap-3 pb-6">
        <Button onClick={() => tampilkan('Masuk dengan email menyusul')}>
          Masuk dengan email
        </Button>
        <TombolGoogle
          onClick={() => tampilkan('Login belum aktif di fondasi ini')}
        />
      </div>
    </main>
  )
}
