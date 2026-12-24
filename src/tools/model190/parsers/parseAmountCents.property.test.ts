import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'

import { centsToEuros } from '../mappers/centsToEuros'
import { parseAmountCents } from './parseAmountCents'
import { splitCsvLine } from './splitCsvLine'

const amount = fc.nat({ max: 10 ** 12 })

describe('modelo 190 amounts and CSV lines', () => {
  it('reads every way of writing an amount to the same cents', async () => {
    await fc.assert(
      fc.property(amount, (cents) => {
        const plain = centsToEuros(cents)
        const spanish = plain.replace('.', ',')
        const grouped = spanish.replace(/\B(?=(?:\d{3})+,)/g, '.')
        const short = spanish.replace(/0$/, '')
        for (const text of [plain, spanish, grouped, short])
          expect(parseAmountCents(text, 'bruto')).toBe(cents)
      }),
    )
  })

  it.each(['1.5,00', '12.50,3', '1234.567,00', '.500,00', '1,396.58'])(
    'refuses %s, whose marks are not thousands and decimals',
    (text) => {
      expect(() => parseAmountCents(text, 'bruto')).toThrow('is not an amount')
    },
  )

  it('splits a quoted CSV line into the values that made it', async () => {
    await fc.assert(
      fc.property(
        fc.array(
          fc
            .string({ unit: fc.constantFrom(...Array.from('aé1 ,"')) })
            .map((v) => v.trim()),
          { minLength: 1, maxLength: 8 },
        ),
        (values) => {
          const line = values
            .map((value) => `"${value.replaceAll('"', '""')}"`)
            .join(',')
          expect(splitCsvLine(line)).toEqual(values)
        },
      ),
    )
  })
})
