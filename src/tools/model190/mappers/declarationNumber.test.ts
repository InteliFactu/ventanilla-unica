import { describe, expect, it } from 'vitest'

import { declarationNumber } from './declarationNumber'

describe('declarationNumber', () => {
  it('starts the sequence for a first declaration or one after a web-form number', () => {
    expect(declarationNumber('2025')).toBe('1902025000001')
    expect(declarationNumber('2025', '1903915124256')).toBe('1902025000001')
  })

  it('follows the previous number of the same year, never reusing one', () => {
    expect(declarationNumber('2025', '1902025000001')).toBe('1902025000002')
    expect(declarationNumber('2025', '1902025000002')).toBe('1902025000003')
  })
})
