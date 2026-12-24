import * as fc from 'fast-check'
import { expect, it } from 'vitest'

import { buildModel303Page } from './builders/buildModel303Page'
import { model303Layouts } from './layouts/model303Layouts'
import { expandModel303FieldGroup } from './mappers/expandModel303FieldGroup'

const exercises = ['2025', '2026'] as const
const tag = '01000'
const amountFields = exercises.flatMap((ejercicio) =>
  (model303Layouts[ejercicio] ?? [])
    .filter((page) => page.tag === tag)
    .flatMap((page) => page.fields.flatMap(expandModel303FieldGroup))
    .filter(([, , kind, allowed]) => kind === 'N' && allowed === undefined)
    .map(([start, width]) => ({ ejercicio, start, width })),
)

it('writes any signed amount at its position and nowhere else', async () => {
  expect(amountFields.length).toBeGreaterThan(0)
  await fc.assert(
    fc.property(
      fc.constantFrom(...amountFields),
      fc.bigInt({ min: 1n, max: 10n ** 15n }),
      fc.boolean(),
      ({ ejercicio, start, width }, cents, negative) => {
        const page = (values: Record<number, string>): string =>
          buildModel303Page({ ejercicio, tag, values })
        const digits = String(cents)
        fc.pre(digits.length < width)
        const written = page({ [start]: negative ? `-${digits}` : digits })
        const blank = page({})
        expect(written).toHaveLength(blank.length)
        const at = start - 1
        const text = written.slice(at, at + width)
        expect(text.startsWith('N')).toBe(negative)
        expect(BigInt(text.replace(/^N/, ''))).toBe(cents)
        expect(written.slice(0, at)).toBe(blank.slice(0, at))
        expect(written.slice(at + width)).toBe(blank.slice(at + width))
      },
    ),
  )
})
