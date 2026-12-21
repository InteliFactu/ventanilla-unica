import { describe, expect, it } from 'vitest'

import { parseTaxAddressKind } from './parseTaxAddressKind'

describe('parseTaxAddressKind', () => {
  it('defaults to fiscal and refuses anything else', () => {
    expect(parseTaxAddressKind(undefined)).toBe('fiscal')
    expect(parseTaxAddressKind('fiscal')).toBe('fiscal')
    expect(parseTaxAddressKind('social')).toBe('social')
    expect(() => parseTaxAddressKind('toString')).toThrow('fiscal or social')
  })
})
