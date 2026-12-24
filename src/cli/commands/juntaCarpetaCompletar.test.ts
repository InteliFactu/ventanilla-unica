import { describe, expect, it } from 'vitest'

import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { buildTestIdentity } from '../../signing/fixtures/buildTestIdentity'
import { juntaCarpetaCompletar } from './juntaCarpetaCompletar'

describe('juntaCarpetaCompletar', () => {
  it('names the territorial codes it needs, before any request', async () => {
    const client = scriptedClient()
    await expect(
      juntaCarpetaCompletar.run(
        client,
        { telefono: '600000000', correo: 'ana@example.org', out: 'x' },
        buildTestIdentity('ANA'),
      ),
    ).rejects.toThrow('--comunidad, --provincia, --municipio')
    expect(client.request.mock.calls).toEqual([])
    expect(juntaCarpetaCompletar.required).toEqual(
      expect.arrayContaining(['comunidad', 'provincia', 'municipio']),
    )
  })
})
