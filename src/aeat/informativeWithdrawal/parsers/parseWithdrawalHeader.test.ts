import { describe, expect, it } from 'vitest'

import { withdrawalRecord } from '../fixtures/withdrawalRecord'
import { parseWithdrawalHeader } from './parseWithdrawalHeader'

describe('parseWithdrawalHeader', () => {
  it('slices the identity and, for the 349 layout, the records and the total', () => {
    expect(parseWithdrawalHeader(withdrawalRecord())).toEqual({
      modelo: '349',
      ejercicio: '2026',
      nif: 'B00000000',
      justificante: '3490000100001',
      registros: 2,
      importe: '163.00',
    })
  })

  it('leaves the count and the total out for another modelo', () => {
    const record = withdrawalRecord().replace('13492026', '13472026')
    expect(parseWithdrawalHeader(record)).toEqual({
      modelo: '347',
      ejercicio: '2026',
      nif: 'B00000000',
      justificante: '3490000100001',
    })
  })
})
