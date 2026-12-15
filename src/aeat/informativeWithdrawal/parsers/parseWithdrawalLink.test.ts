import { describe, expect, it } from 'vitest'

import { withdrawalDetailHtml } from '../fixtures/withdrawalDetailHtml'
import { parseWithdrawalLink } from './parseWithdrawalLink'

describe('parseWithdrawalLink', () => {
  it('reads the URL of the baja por sustitución link, not the baja de detalle one', () => {
    expect(parseWithdrawalLink(withdrawalDetailHtml())).toBe(
      'https://www1.agenciatributaria.gob.es/wlpl/DDII-INTE/BajaDeclaracionO?CODEXPED=2026349000000000000001&CANAL=SINCANAL&SUBCANAL= &TIMESTAMP= &nif=B00000000&niv=1',
    )
  })

  it('is undefined when the service is not offered', () => {
    expect(parseWithdrawalLink(withdrawalDetailHtml(false))).toBeUndefined()
  })
})
