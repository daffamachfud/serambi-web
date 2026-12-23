import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { KolomKode } from '../KolomKode'

function Contoh() {
  const [nilai, setNilai] = useState('')
  return <KolomKode nilai={nilai} onUbah={setNilai} />
}

describe('KolomKode', () => {
  it('hanya menerima enam angka', async () => {
    const user = userEvent.setup()
    render(<Contoh />)

    await user.type(screen.getByLabelText('Kode'), '12ab345678')

    expect(screen.getByLabelText('Kode')).toHaveValue('123456')
    expect(screen.getByText('1')).toBeVisible()
    expect(screen.getByText('6')).toBeVisible()
  })
})
