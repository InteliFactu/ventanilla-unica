import { describe, expect, it } from 'vitest'

import { withdrawalPageHtml } from '../fixtures/withdrawalPageHtml'
import { withdrawalRecord } from '../fixtures/withdrawalRecord'
import { parseWithdrawalFields } from './parseWithdrawalFields'

describe('parseWithdrawalFields', () => {
  it('reads the hidden inputs of the last datos_envio form, in order, untrimmed', () => {
    expect(parseWithdrawalFields(withdrawalPageHtml())).toEqual([
      ['ACCION', 'FIRMAR'],
      ['det_ini', withdrawalRecord()],
      ['CODEXPED', '2026349000000000000001'],
      ['SUBCANAL', ' '],
      ['TS', '20260101000000000000'],
      ['FIRNIF', ''],
      ['FIRNOMBRE', ''],
      ['FIR', ''],
    ])
  })

  it('refuses a page without the form', () => {
    expect(() => parseWithdrawalFields('<html></html>')).toThrow(
      /no signing form/,
    )
  })
})
