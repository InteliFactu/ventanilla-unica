import { describe, expect, it } from 'vitest'

import { withdrawalPageHtml } from '../fixtures/withdrawalPageHtml'
import { parseWithdrawalPage } from '../parsers/parseWithdrawalPage'
import { withWithdrawalSignature } from './withWithdrawalSignature'

describe('withWithdrawalSignature', () => {
  it('fills the three firma básica fields and leaves the rest as they are', () => {
    const fields = withWithdrawalSignature(
      parseWithdrawalPage(withdrawalPageHtml()),
    )
    expect(fields.slice(-3)).toEqual([
      ['FIRNIF', 'B00000000'],
      ['FIRNOMBRE', 'EMPRESA DE PRUEBA SL'],
      ['FIR', 'FirmaBasica'],
    ])
    expect(fields.slice(0, 2)).toEqual([
      ['ACCION', 'FIRMAR'],
      ['det_ini', expect.stringContaining('3490000100001')],
    ])
  })
})
