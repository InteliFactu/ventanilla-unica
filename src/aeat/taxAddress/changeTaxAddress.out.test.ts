import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { expect, it } from 'vitest'

import { changeTaxAddress } from './changeTaxAddress'
import { m036Portal } from './fixtures/m036Portal'
import { taxAddressRequest } from './fixtures/taxAddressRequest'

it('reports the 036 as filed when --out cannot be completed', async () => {
  const result = await changeTaxAddress(
    { request: m036Portal(), cookie: () => undefined },
    {
      ...taxAddressRequest,
      confirm: true,
      out: await mkdtemp(join(tmpdir(), 'm036-')),
    },
  )
  expect(result.executed).toBe(true)
  expect(result.receipt?.saveError).toContain('the act is done')
})
