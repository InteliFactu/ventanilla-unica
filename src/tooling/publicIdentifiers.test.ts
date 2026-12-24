/* eslint-disable security/detect-non-literal-fs-filename -- the paths come from git's own list of tracked files */
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

// NIF, NIE or CIF (with the separators people type, or after an escaped newline
// in raw JSON), then IBAN.
const identifiers =
  /(?:(?<![A-Za-z0-9])|(?<=\\n))(?:\d{2}\.?\d{3}\.?\d{3}[ -]?[A-HJ-NP-TV-Z]|[XYZ][ -]?\d{7}[ -]?[A-Z]|[A-HJNP-SUVW][ -]?\d{7}[0-9A-J])(?![A-Za-z0-9])|ES\d{2}(?:[ -]?\d{4}){5}/g
// Numbers nobody holds: mostly zeros, one digit repeated, or a plain sequence.
const invented = /^(?:\d*0{5}\d{0,5}|(\d)\1+|0?1234567\d?|87654321)$/
// Public bodies: a town hall, the SEPE and two DIR3 units.
const publicBodies = new Set([
  'S2817035E',
  'Q2819009H',
  'E00142804',
  'A11030071',
])

const isPrivate = (found: string): boolean => {
  const compact = found.replaceAll(/[ .-]/g, '')
  return (
    !publicBodies.has(compact) && !invented.test(compact.replaceAll(/\D/g, ''))
  )
}

const privateLines = (path: string, text: string): string[] =>
  text
    .split('\n')
    .flatMap((line, index) =>
      (line.match(identifiers) ?? []).some(isPrivate)
        ? [`${path}:${String(index + 1)}`]
        : [],
    )

describe('identifiers in a public repository', () => {
  it('finds a NIF, NIE, CIF or IBAN that is not an invented one', () => {
    // Joined here so that this file does not match itself.
    const join = (...parts: string[]): string => parts.join('')
    for (const found of [
      join('4830', '9217', 'K'),
      join('48.', '309.', '217-K'),
      join('X', '4830921', 'K'),
      join('B', '4830', '9217'),
      join('ES', '4821003098', '712200345671'),
    ])
      expect(privateLines('a.md', `one\nthe holder ${found}.`)).toEqual([
        'a.md:2',
      ])
    expect(privateLines('a.md', '00000000T 12345678Z B00000000')).toEqual([])
  })

  it('has none in any tracked file', () => {
    const listed = spawnSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
    expect(listed.status).toBe(0)
    const paths = listed.stdout.split('\0').filter((path) => path !== '')
    expect(paths.length).toBeGreaterThan(0)
    // Only the places are printed: the log of the workflow is public too.
    expect(
      paths
        .flatMap((path) => privateLines(path, readFileSync(path, 'utf8')))
        .join('\n'),
    ).toBe('')
  })
})
