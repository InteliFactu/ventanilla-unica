import { describe, expect, it } from 'vitest'

import { validateAeatDeferralRequest } from './validateAeatDeferralRequest'

const valid = {
  nif: 'b00000000',
  deuda: 'A0000000000000001',
  importe: '427.66',
  plazos: '8',
  'primer-plazo': '20-02-2030',
}

describe('validateAeatDeferralRequest', () => {
  it('normalises the NIF and the amount', () => {
    expect(validateAeatDeferralRequest(valid)).toEqual({
      nif: 'B00000000',
      deuda: 'A0000000000000001',
      importe: '427,66',
      plazos: 8,
      primerPlazo: '20-02-2030',
    })
  })

  it('refuses instalments under 50 EUR', () => {
    expect(() =>
      validateAeatDeferralRequest({ ...valid, plazos: '9' }),
    ).toThrow(/at least 50 EUR/)
  })

  it('refuses a first instalment that is not a 5th or a 20th', () => {
    expect(() =>
      validateAeatDeferralRequest({ ...valid, 'primer-plazo': '21-02-2030' }),
    ).toThrow(/5th or a 20th/)
  })

  it('refuses a debt that is not a clave de liquidación', () => {
    expect(() =>
      validateAeatDeferralRequest({ ...valid, deuda: 'X1' }),
    ).toThrow(/clave de liquidación/)
  })

  it('refuses a missing NIF, a bad amount and a bad number of instalments', () => {
    expect(() => validateAeatDeferralRequest({ ...valid, nif: '' })).toThrow(
      /--nif/,
    )
    expect(() =>
      validateAeatDeferralRequest({ ...valid, importe: '4' }),
    ).toThrow(/two decimals/)
    expect(() =>
      validateAeatDeferralRequest({ ...valid, plazos: 'x' }),
    ).toThrow(/whole number/)
    expect(() =>
      validateAeatDeferralRequest({ ...valid, plazos: '0' }),
    ).toThrow(/between 1 and 24/)
  })
})
