import { describe, expect, it, vi } from 'vitest'

import { acceptAeatPower } from '../../aeat/powers/acceptAeatPower'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { aeatAceptarApoderamiento } from './aeatAceptarApoderamiento'

vi.mock('../../aeat/powers/acceptAeatPower')

describe('aeat aceptar-apoderamiento', () => {
  const client = scriptedClient()

  it('requires --nif and a numeric --id', async () => {
    await expect(
      aeatAceptarApoderamiento.run(client, { id: '1' }),
    ).rejects.toThrow('--nif')
    await expect(
      aeatAceptarApoderamiento.run(client, { nif: '00000000T', id: 'x' }),
    ).rejects.toThrow('--id')
  })

  it('stays a plan without --confirmar si and acts only with it', async () => {
    const options = { nif: '00000000T', id: '2020000000001' }
    await aeatAceptarApoderamiento.run(client, options)
    expect(acceptAeatPower).toHaveBeenLastCalledWith(
      client,
      '00000000T',
      '2020000000001',
      false,
    )
    await aeatAceptarApoderamiento.run(client, {
      ...options,
      confirmar: 'si',
    })
    expect(acceptAeatPower).toHaveBeenLastCalledWith(
      client,
      '00000000T',
      '2020000000001',
      true,
    )
    expect(aeatAceptarApoderamiento.effect).toBe('write')
  })
})
