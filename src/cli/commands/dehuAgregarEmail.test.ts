import { describe, expect, it, vi } from 'vitest'

import { addDehuContactEmail } from '../../dehu/contactEmailAddition/addDehuContactEmail'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { dehuAgregarEmail } from './dehuAgregarEmail'

vi.mock('../../dehu/contactEmailAddition/addDehuContactEmail')

describe('dehu agregar-email', () => {
  const client = scriptedClient()
  const email = 'a@example.org'

  it('requires --email and only plans without --confirmar si', async () => {
    await expect(dehuAgregarEmail.run(client, {})).rejects.toThrow('--email')
    await dehuAgregarEmail.run(client, { email })
    expect(addDehuContactEmail).toHaveBeenLastCalledWith(client, email, false)
    expect(dehuAgregarEmail.effect).toBe('write')
  })

  it('applies with --confirmar si', async () => {
    await dehuAgregarEmail.run(client, { email, confirmar: 'si' })
    expect(addDehuContactEmail).toHaveBeenLastCalledWith(client, email, true)
  })
})
