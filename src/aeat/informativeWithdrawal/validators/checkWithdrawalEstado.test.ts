import { describe, expect, it } from 'vitest'

import { checkWithdrawalEstado } from './checkWithdrawalEstado'

describe('checkWithdrawalEstado', () => {
  it('accepts a declaration in force', () => {
    expect(() => {
      checkWithdrawalEstado('DECLARACION CORRECTA (15.12.2026)', 'J')
    }).not.toThrow()
  })

  it('refuses one already withdrawn', () => {
    expect(() => {
      checkWithdrawalEstado('DECLARACION DE BAJA', 'J')
    }).toThrow(/already withdrawn/)
  })
})
