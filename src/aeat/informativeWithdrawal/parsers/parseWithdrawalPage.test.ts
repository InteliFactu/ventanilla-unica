import { describe, expect, it } from 'vitest'

import { withdrawalPageHtml } from '../fixtures/withdrawalPageHtml'
import { parseWithdrawalPage } from './parseWithdrawalPage'

describe('parseWithdrawalPage', () => {
  it('reads the expediente, state, periodo, record and firma básica identity', () => {
    const page = parseWithdrawalPage(withdrawalPageHtml())
    expect(page).toMatchObject({
      expediente: '2026349000000000000001',
      estado: 'DECLARACION CORRECTA (15.12.2026)',
      periodo: '1T',
      signerNif: 'B00000000',
      signerNombre: 'EMPRESA DE PRUEBA SL',
    })
    expect(page.header.justificante).toBe('3490000100001')
  })
})
