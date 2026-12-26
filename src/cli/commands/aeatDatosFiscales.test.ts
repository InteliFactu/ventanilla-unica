import { describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../http/types/HttpClient'
import { aeatDatosFiscales } from './aeatDatosFiscales'

vi.mock('../../aeat/fiscalData/readAeatFiscalData', () => ({
  readAeatFiscalData: vi.fn(async (_client: unknown, ...args: unknown[]) =>
    Promise.resolve(args),
  ),
}))

const client: HttpClient = { request: vi.fn(), cookie: () => undefined }

describe('aeatDatosFiscales', () => {
  it('requires --nif and --ejercicio', async () => {
    await expect(
      aeatDatosFiscales.run(client, { ejercicio: '2025' }),
    ).rejects.toThrow(/--nif is required/)
    await expect(
      aeatDatosFiscales.run(client, { nif: 'B00000000' }),
    ).rejects.toThrow(/--ejercicio is required/)
  })

  it('passes nif, ejercicio and --out through', async () => {
    expect(
      await aeatDatosFiscales.run(client, {
        nif: 'B00000000',
        ejercicio: '2025',
        out: '/tmp/x',
      }),
    ).toEqual(['B00000000', '2025', '/tmp/x'])
  })
})
