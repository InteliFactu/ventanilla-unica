import { describe, expect, it } from 'vitest'

import { validateAbonadoPassword } from './validateAbonadoPassword'

describe('validateAbonadoPassword', () => {
  it('accepts three classes within 8 to 30 characters', () => {
    expect(validateAbonadoPassword('Abcdefg1')).toBe('Abcdefg1')
  })

  it('refuses a missing, short or two-class password', () => {
    expect(() => validateAbonadoPassword(undefined)).toThrow(
      'VENTANILLA_UNICA_ABONADO_PASSWORD',
    )
    expect(() => validateAbonadoPassword('Ab1')).toThrow('8 to 30')
    expect(() => validateAbonadoPassword('abcdefgh1')).toThrow('three of')
  })
})
