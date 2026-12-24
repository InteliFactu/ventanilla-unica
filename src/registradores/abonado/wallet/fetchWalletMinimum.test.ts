import { describe, expect, it } from 'vitest'

import { htmlResponse } from '../../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../../http/fixtures/scriptedClient'
import type { WalletMinimum } from '../types/WalletMinimum'
import { fetchWalletMinimum } from './fetchWalletMinimum'

const ask = async (status: number, text: string): Promise<WalletMinimum> =>
  fetchWalletMinimum(
    scriptedClient({
      ...htmlResponse('https://sede.registradores.org/api/amount', text),
      status,
    }),
    'B00000000',
  )

describe('fetchWalletMinimum', () => {
  it('reads the minimum of an active wallet', async () => {
    await expect(ask(200, '{"amountMinimum":"20"}')).resolves.toMatchObject({
      active: true,
      minimumEur: 20,
    })
  })

  it('reads E0013 as no active wallet', async () => {
    await expect(ask(400, '{"message":"E0013"}')).resolves.toEqual({
      active: false,
      sedeAnswer: 'E0013',
    })
  })

  it.each([
    [500, '{"message":"E0001"}', 'E0001'],
    [503, '{}', 'HTTP 503'],
    [200, '{"amountMinimum":null}', 'HTTP 200'],
  ])('throws on any other answer (%i %s)', async (status, text, cause) => {
    await expect(ask(status, text)).rejects.toThrow(
      `did not say whether there is a wallet (${cause})`,
    )
  })
})
