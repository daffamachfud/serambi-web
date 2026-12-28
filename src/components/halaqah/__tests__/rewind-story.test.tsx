import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ToastProvider } from '@/components/ui/Toast'
import { warnaRewind } from '@/lib/domain/rewind'
import { RewindStory } from '../RewindStory'

const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))

describe('RewindStory', () => {
  it('maju dan mundur lewat ketukan dan papan ketik', async () => {
    const user = userEvent.setup()
    render(
      <ToastProvider>
        <RewindStory
          judul="Rewind Rajab 1448"
          berkas="rewind-1448-07"
          halaman={[
            [{ jenis: 'besar', isi: '96%' }],
            [{ jenis: 'nama', isi: 'Tilawah' }],
          ]}
          warna={warnaRewind(7)}
          tutup="/raport"
        />
      </ToastProvider>,
    )
    const mundur = screen.getByRole('button', { name: 'Halaman sebelumnya' })
    const maju = screen.getByRole('button', { name: 'Halaman berikutnya' })
    expect(screen.getByText('96%')).toBeInTheDocument()
    expect(mundur).toBeDisabled()

    await user.click(maju)
    expect(screen.getByRole('heading', { name: 'Tilawah' })).toBeInTheDocument()
    expect(maju).toBeDisabled()

    await user.keyboard('{ArrowLeft}')
    expect(screen.getByText('96%')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(push).toHaveBeenCalledWith('/raport')
    expect(screen.getByRole('link', { name: 'Tutup' })).toHaveAttribute(
      'href',
      '/raport',
    )
  })
})
