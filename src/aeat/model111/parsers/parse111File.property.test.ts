import * as fc from 'fast-check'
import { expect, it } from 'vitest'

import { buildModel111File } from '../../../tools/model111/buildModel111File'
import { parse111File } from './parse111File'

const euros = (cents: number): string =>
  `${String(Math.trunc(cents / 100))},${String(cents % 100).padStart(2, '0')}`

const group = fc
  .record({
    count: fc.integer({ min: 1, max: 99_999_999 }),
    tax: fc.integer({ min: 1, max: 10 ** 12 }),
    net: fc.nat({ max: 10 ** 12 }),
  })
  .map(({ count, tax, net }) => ({
    tax,
    text: `${String(count)}/${euros(tax + net)}/${euros(tax)}`,
  }))

it('reads back any modelo 111 file it writes, to the cent', async () => {
  await fc.assert(
    fc.property(
      group,
      group,
      fc.constantFrom('1T', '4T', '01', '12'),
      fc.option(fc.nat(), { nil: undefined }),
      (work, activities, periodo, paid) => {
        const total = work.tax + activities.tax
        const complementary =
          paid === undefined
            ? {}
            : {
                complementaria: '1110000000001',
                anterior: euros(paid % total),
              }
        const options = {
          nif: 'B12345674',
          nombre: 'EXAMPLE SL',
          ejercicio: '2026',
          periodo,
          trabajo: work.text,
          actividades: activities.text,
          ...complementary,
        }
        const file = Buffer.from(buildModel111File(options), 'latin1')
        expect(file).toHaveLength(1346)
        expect(parse111File(file)).toMatchObject({
          ...options,
          result: euros(total - ((paid ?? 0) % total)),
        })
      },
    ),
  )
})
