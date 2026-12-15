import { describe, expect, it } from 'vitest'

import { withdrawalPageHtml } from '../fixtures/withdrawalPageHtml'
import { withdrawalRecord } from '../fixtures/withdrawalRecord'
import { parseWithdrawalPage } from '../parsers/parseWithdrawalPage'
import { checkWithdrawalPage } from './checkWithdrawalPage'

const query = {
  nif: 'B00000000',
  modelo: '349',
  ejercicio: '2026',
  justificante: '3490000100001',
}
const expediente = '2026349000000000000001'

describe('checkWithdrawalPage', () => {
  it('accepts the page of exactly the requested declaration', () => {
    expect(() => {
      checkWithdrawalPage(
        parseWithdrawalPage(withdrawalPageHtml()),
        query,
        expediente,
      )
    }).not.toThrow()
  })

  it('refuses a page whose record has another justificante', () => {
    const page = parseWithdrawalPage(
      withdrawalPageHtml(withdrawalRecord('3490000200001')),
    )
    expect(() => {
      checkWithdrawalPage(page, query, expediente)
    }).toThrow(/justificante 3490000200001 instead of 3490000100001/)
  })

  it('refuses another expediente, NIF or modelo', () => {
    const page = parseWithdrawalPage(withdrawalPageHtml())
    expect(() => {
      checkWithdrawalPage(
        page,
        { ...query, nif: 'B11111111', modelo: '347' },
        'X',
      )
    }).toThrow(/modelo .*NIF .*expediente /s)
  })

  it('refuses a page already withdrawn', () => {
    const page = parseWithdrawalPage(
      withdrawalPageHtml(withdrawalRecord(), 'DECLARACION DE BAJA'),
    )
    expect(() => {
      checkWithdrawalPage(page, query, expediente)
    }).toThrow(/already withdrawn/)
  })
})
