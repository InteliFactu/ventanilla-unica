import { describe, expect, it } from 'vitest'

import { validateWalletQuery } from './validateWalletQuery'

describe('validateWalletQuery', () => {
  it('reads whole euros', () => {
    expect(validateWalletQuery({ importe: '150' }, false)).toEqual({
      importe: 150,
      cartera: undefined,
    })
  })

  it('refuses a fraction and an unnamed wallet when confirmed', () => {
    expect(() => validateWalletQuery({ importe: '1.5' }, false)).toThrow(
      'whole number',
    )
    expect(() => validateWalletQuery({ importe: '150' }, true)).toThrow(
      '--cartera',
    )
  })
})
