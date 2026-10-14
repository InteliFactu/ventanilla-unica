import { describe, expect, it } from 'vitest'

import { validateIriaOrderNumber } from './validateIriaOrderNumber'

describe('validateIriaOrderNumber', () => {
  it('accepts ten digits and a letter, normalised', () => {
    expect(validateIriaOrderNumber(' 1000000001i ')).toBe('1000000001I')
  })

  it.each([undefined, '', '1000000001', '100548470I', 'X005484700I'])(
    'rejects %s',
    (value) => {
      expect(() => validateIriaOrderNumber(value)).toThrow(/--orden/)
    },
  )
})
