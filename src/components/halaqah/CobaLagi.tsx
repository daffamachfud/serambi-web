'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'

export function CobaLagi() {
  const router = useRouter()
  const [memuat, mulai] = useTransition()
  return (
    <div className="mx-auto w-full max-w-xs px-6">
      <Button
        varian="sekunder"
        disabled={memuat}
        onClick={() => mulai(() => router.refresh())}
      >
        {memuat ? 'Memuat' : 'Coba lagi'}
      </Button>
    </div>
  )
}
