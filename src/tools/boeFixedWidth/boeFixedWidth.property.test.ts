import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'

import { buildFixedWidthRecord } from './builders/buildFixedWidthRecord'
import { plainUpperText } from './mappers/plainUpperText'
import type { FixedWidthField } from './types/FixedWidthField'
import { validateFixedWidthRecord } from './validators/validateFixedWidthRecord'

const spanishText = fc.string({
  unit: fc.constantFrom(...Array.from('abzñçáéíóúüABZÑÇÁÉÍÓÚÜ0189 .,-&ªº')),
  maxLength: 40,
})

/** Fields laid out with gaps of up to three blanks, each with a value that fits. */
const layout = fc
  .array(
    fc.record({
      gap: fc.nat({ max: 3 }),
      spare: fc.nat({ max: 5 }),
      value: fc.oneof(
        fc.bigInt({ min: 0n, max: 10n ** 17n - 1n }).map(String),
        spanishText,
      ),
    }),
    { minLength: 1, maxLength: 12 },
  )
  .map((items) => {
    let end = 0
    const fields = items.map(({ gap, spare, value }, index) => {
      const digits = /^\d+$/.test(value)
      const text = digits ? value : plainUpperText(value)
      const field: FixedWidthField = {
        name: `f${String(index)}`,
        start: end + gap + 1,
        length: text.length + spare + 1,
        kind: digits ? 'N' : 'A',
      }
      end += gap + field.length
      return { field, value, text }
    })
    return { recordLength: end + 2, fields }
  })

describe('fixed-width records, for any design and values', () => {
  it('writes a valid record that gives every value back at its position', async () => {
    await fc.assert(
      fc.property(layout, ({ recordLength, fields }) => {
        const schema = {
          recordLength,
          fields: fields.map(({ field }) => field),
        }
        const record = buildFixedWidthRecord(
          schema,
          Object.fromEntries(
            fields.map(({ field, value }) => [field.name, value]),
          ),
        )
        expect(validateFixedWidthRecord(schema, record)).toEqual([])
        for (const { field, text } of fields) {
          const written = record.slice(
            field.start - 1,
            field.start - 1 + field.length,
          )
          expect(field.kind === 'N' ? BigInt(written) : written.trim()).toBe(
            field.kind === 'N' ? BigInt(text) : text,
          )
        }
      }),
    )
  })

  it('refuses a value longer than its field instead of cutting it', async () => {
    await fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 20 }),
        fc.constantFrom('A' as const, 'N' as const),
        (length, kind) => {
          const schema = {
            recordLength: length,
            fields: [{ name: 'f', start: 1, length, kind }],
          }
          expect(() =>
            buildFixedWidthRecord(schema, { f: '1'.repeat(length + 1) }),
          ).toThrow('does not fit')
        },
      ),
    )
  })

  it('normalises text once and for all, to letters of ISO-8859-1', async () => {
    await fc.assert(
      fc.property(spanishText, (value) => {
        const text = plainUpperText(value)
        expect(text).toMatch(/^[A-Z0-9ÑÇ ]*$/)
        expect(plainUpperText(text)).toBe(text)
        expect(Buffer.from(text, 'latin1').toString('latin1')).toBe(text)
      }),
    )
  })

  it('keeps every letter or refuses the text, never drops one', async () => {
    const letters = (text: string): number =>
      text.match(/(?![ªº])\p{L}/gu)?.length ?? 0
    await fc.assert(
      fc.property(
        fc.oneof(spanishText, fc.string({ unit: 'grapheme' })),
        (value) => {
          let text: string
          try {
            text = plainUpperText(value)
          } catch {
            return
          }
          expect(letters(text)).toBeGreaterThanOrEqual(letters(value))
        },
      ),
    )
  })
})
