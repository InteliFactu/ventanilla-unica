import { describe, expect, it } from 'vitest'

import { decodeTextString } from './decodeTextString'

describe('decodeTextString', () => {
  it.each([
    ['(Firma)', 'Firma'],
    ['(Firma t\u00e9cnico)', 'Firma técnico'],
    ['(Firma t\\351cnico)', 'Firma técnico'],
    ['(a \\(b\\) \\\\ c\\\nd\\te)', 'a (b) \\ cd\te'],
    ['(a\r\nb)', 'a\nb'],
    ['(\\2405 \\200)', '€5 •'],
    ['<4669726d612074e9636e69636f>', 'Firma técnico'],
    ['<46 69 72\n6D 61 2>', 'Firma '],
    ['<FEFF004600690072006D0061>', 'Firma'],
    ['<feff0074 00e9>', 'té'],
    ['(\\376\\377\\000t\\000\\351)', 'té'],
    ['<efbbbf74c3a9>', 'té'],
  ])('decodes %j', (raw, text) => {
    expect(decodeTextString(raw)).toBe(text)
  })
})
