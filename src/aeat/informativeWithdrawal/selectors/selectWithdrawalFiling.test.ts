import { describe, expect, it } from 'vitest'

import { parseInformativeRows } from '../../informatives/parsers/parseInformativeRows'
import { withdrawalListHtml } from '../fixtures/withdrawalListHtml'
import { selectWithdrawalFiling } from './selectWithdrawalFiling'

const query = {
  nif: 'B00000000',
  modelo: '349',
  ejercicio: '2026',
  justificante: '3490000200001',
}
const filings = parseInformativeRows(
  withdrawalListHtml(['DECLARACION CORRECTA', 'DECLARACION CORRECTA']),
)

describe('selectWithdrawalFiling', () => {
  it('picks the filing with exactly that justificante', () => {
    expect(selectWithdrawalFiling(filings, query).periodo).toBe('2T')
  })

  it('refuses a justificante that is not listed', () => {
    expect(() =>
      selectWithdrawalFiling(filings, {
        ...query,
        justificante: '3490000900001',
      }),
    ).toThrow(/nothing is withdrawn/)
  })
})
