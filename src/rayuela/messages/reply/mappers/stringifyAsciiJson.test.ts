import { expect, it } from 'vitest'
import { stringifyAsciiJson } from './stringifyAsciiJson'

it('writes accents, punctuation and emoji in ASCII and keeps the value', () => {
  const value = { T_ASUNTO: 'RE: Tutoría', T_MENSAJE: '<p>¿Mañana? 🎄</p>' }
  const json = stringifyAsciiJson(value)
  expect(json).toMatch(/^[\x20-\x7E]+$/)
  expect(json).toContain(String.raw`Tutor\u00eda`)
  expect(JSON.parse(json)).toEqual(value)
})
