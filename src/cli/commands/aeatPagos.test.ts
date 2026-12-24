import { describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../http/types/HttpClient'
import { aeatPagos } from './aeatPagos'

vi.mock('../../aeat/payments/listAeatPayments', () => ({
  listAeatPayments: vi.fn(async (...args: unknown[]) => Promise.resolve(args)),
}))

const client: HttpClient = { request: vi.fn(), cookie: () => undefined }

describe('aeatPagos', () => {
  it('answers only for the certificate holder, whom MisPagos always lists', () => {
    expect(aeatPagos.holderOnly).toBe(true)
  })

  it('reads the holder’s own payments', async () => {
    await expect(
      aeatPagos.run(client, { nif: '00000000T', out: '/tmp/out' }),
    ).resolves.toEqual([client, '00000000T', '/tmp/out'])
  })
})
