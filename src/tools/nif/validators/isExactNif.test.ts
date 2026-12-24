import { describe, expect, it } from 'vitest'

import { isExactNif } from './isExactNif'

describe('isExactNif', () => {
  it('takes a valid NIF only as a form takes it', () => {
    expect(isExactNif('00000000T')).toBe(true)
    expect(isExactNif('B00000000')).toBe(true)
    expect(isExactNif('00000000A')).toBe(false)
    expect(isExactNif('00000000-T')).toBe(false)
    expect(isExactNif('00000000t')).toBe(false)
  })
})
