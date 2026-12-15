import { describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../http/types/HttpClient'
import { aeatBajaInformativa } from './aeatBajaInformativa'

vi.mock('../../aeat/informativeWithdrawal/withdrawInformative', () => ({
  withdrawInformative: vi.fn(
    async (_client: unknown, query: unknown, context: unknown) =>
      Promise.resolve({ query, context }),
  ),
}))

const client: HttpClient = { request: vi.fn(), cookie: () => undefined }
const options = {
  nif: 'B00000000',
  modelo: '349',
  ejercicio: '2026',
  justificante: '3490000100001',
}

describe('aeatBajaInformativa', () => {
  it('is a write act that needs the modelo, ejercicio and justificante', () => {
    expect(aeatBajaInformativa.effect).toBe('write')
    expect(aeatBajaInformativa.required).toEqual([
      'modelo',
      'ejercicio',
      'justificante',
    ])
  })

  it('requires --nif and the three identifiers', async () => {
    await expect(
      aeatBajaInformativa.run(client, { ...options, nif: undefined }),
    ).rejects.toThrow(/--nif is required/)
    await expect(
      aeatBajaInformativa.run(client, { ...options, justificante: undefined }),
    ).rejects.toThrow(/--justificante/)
  })

  it('stays unconfirmed unless --confirmar si is given exactly', async () => {
    const plan = (await aeatBajaInformativa.run(client, {
      ...options,
      confirmar: 'yes',
    })) as { context: { confirmed: boolean } }
    const act = (await aeatBajaInformativa.run(client, {
      ...options,
      confirmar: 'si',
      out: '/tmp/x',
    })) as { query: unknown; context: { confirmed: boolean; outDir: string } }
    expect(plan.context.confirmed).toBe(false)
    expect(act.context).toEqual({ confirmed: true, outDir: '/tmp/x' })
    expect(act.query).toEqual(options)
  })
})
