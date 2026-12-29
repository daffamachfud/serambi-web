import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TombolGoogle } from '../TombolGoogle'

describe('TombolGoogle', () => {
  it('menampilkan logo dan label lanjut dengan Google', () => {
    render(<TombolGoogle />)
    const tombol = screen.getByRole('button', { name: 'Lanjut dengan Google' })
    expect(tombol.querySelector('svg')).not.toBeNull()
  })
})
