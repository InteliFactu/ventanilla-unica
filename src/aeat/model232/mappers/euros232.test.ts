import { describe, expect, it } from 'vitest'
import { euros232 } from './euros232'

describe('euros232', () => {
  it('turns cents into the form amount', () => {
    expect(euros232('00000000000950000')).toBe('9500,00')
    expect(euros232('00000000000000005')).toBe('0,05')
  })

  it('refuses a short field', () => {
    expect(() => euros232('950000')).toThrow('invalid amount')
  })
})
