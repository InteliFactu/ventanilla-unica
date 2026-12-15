import { describe, expect, it } from 'vitest'

import { withdrawalPageHtml } from '../fixtures/withdrawalPageHtml'
import { parseWithdrawalPage } from '../parsers/parseWithdrawalPage'
import { mapWithdrawalPlan } from './mapWithdrawalPlan'

describe('mapWithdrawalPlan', () => {
  it('names what is withdrawn, its state, records, total and signer', () => {
    expect(
      mapWithdrawalPlan(parseWithdrawalPage(withdrawalPageHtml())),
    ).toEqual([
      'Withdraw modelo 349 2026 of B00000000: justificante 3490000100001, periodo 1T, expediente 2026349000000000000001',
      'State now: DECLARACION CORRECTA (15.12.2026)',
      'Records: 2; total 163.00',
      'Signed with the firma básica as B00000000 EMPRESA DE PRUEBA SL',
    ])
  })
})
