import { describe, expect, it, vi } from 'vitest'

import { verifyDehuContactEmail } from '../../dehu/contactEmailVerification/verifyDehuContactEmail'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { dehuVerificarEmail } from './dehuVerificarEmail'

vi.mock('../../dehu/contactEmailVerification/verifyDehuContactEmail')

describe('dehu verificar-email', () => {
  const client = scriptedClient()
  const email = 'a@example.org'

  it('requires --email and --codigo and only plans without --confirmar si', async () => {
    await expect(dehuVerificarEmail.run(client, {})).rejects.toThrow('--email')
    await expect(dehuVerificarEmail.run(client, { email })).rejects.toThrow(
      '--codigo',
    )
    await dehuVerificarEmail.run(client, { email, codigo: '123456' })
    expect(verifyDehuContactEmail).toHaveBeenLastCalledWith(
      client,
      email,
      '123456',
      false,
    )
    expect(dehuVerificarEmail.effect).toBe('write')
  })

  it('applies with --confirmar si', async () => {
    await dehuVerificarEmail.run(client, {
      email,
      codigo: '123456',
      confirmar: 'si',
    })
    expect(verifyDehuContactEmail).toHaveBeenLastCalledWith(
      client,
      email,
      '123456',
      true,
    )
  })
})
