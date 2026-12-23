import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Chip } from '../Chip'
import { Stepper } from '../Stepper'
import { Switch } from '../Switch'

describe('kontrol dasar', () => {
  it('menandai chip yang terpilih', () => {
    render(<Chip terpilih>Sudah</Chip>)
    expect(screen.getByRole('button', { name: 'Sudah' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('mengubah switch', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Switch label="Sedang udzur" aktif={false} onChange={onChange} />)
    await user.click(screen.getByRole('switch', { name: 'Sedang udzur' }))
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('menaikkan stepper', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Stepper label="lembar" nilai={3} onChange={onChange} />)
    await user.click(screen.getByRole('button', { name: 'Tambah lembar' }))
    expect(onChange).toHaveBeenCalledWith(4)
  })
})
