import { describe, expect, it, vi } from 'vitest'

import { readClaveContact } from '../../aeat/claveContact/readClaveContact'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { aeatClaveContacto } from './aeatClaveContacto'

vi.mock('../../aeat/claveContact/readClaveContact')

const client = scriptedClient()

describe('aeat clave-contacto', () => {
  it('is a read that requires --nif and --soporte', async () => {
    expect(aeatClaveContacto.effect).toBeUndefined()
    await expect(
      aeatClaveContacto.run(client, { soporte: 'ABC123456' }),
    ).rejects.toThrow('--nif')
    await expect(
      aeatClaveContacto.run(client, { nif: '00000000T' }),
    ).rejects.toThrow('--soporte')
    await aeatClaveContacto.run(client, {
      nif: '00000000T',
      soporte: 'ABC123456',
    })
    expect(readClaveContact).toHaveBeenCalledWith(
      client,
      '00000000T',
      'ABC123456',
    )
  })
})
