import { describe, expect, it } from 'vitest'

import { fakeWithdrawalClient } from '../fixtures/fakeWithdrawalClient'
import { postWithdrawal } from './postWithdrawal'

describe('postWithdrawal', () => {
  it('posts the Latin-1 form to the baja URL', async () => {
    const { client, request } = fakeWithdrawalClient()
    const url =
      'https://www1.agenciatributaria.gob.es/wlpl/DDII-INTE/BajaDeclaracionO?x=1'
    await postWithdrawal(client, url, [
      ['ACCION', 'FIRMAR'],
      ['FIRNOMBRE', 'NIÑO SL'],
    ])
    expect(request).toHaveBeenCalledWith(url, {
      method: 'POST',
      body: 'ACCION=FIRMAR&FIRNOMBRE=NI%D1O%20SL',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=ISO-8859-1',
      },
      defaultCharset: 'iso-8859-1',
    })
  })
})
