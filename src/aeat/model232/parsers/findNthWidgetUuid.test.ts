import { describe, expect, it } from 'vitest'
import { findNthWidgetUuid } from './findNthWidgetUuid'

describe('findNthWidgetUuid', () => {
  const html =
    "['zul.inp.Intbox','a1',{id:'T1_EJERCICIO'}],['zul.inp.Intbox','b2',{width:'4em',id:'T1_EJERCICIO'}]"

  it('picks the n-th declaration', () => {
    expect(findNthWidgetUuid(html, 'T1_EJERCICIO', 0)).toBe('a1')
    expect(findNthWidgetUuid(html, 'T1_EJERCICIO', 1)).toBe('b2')
  })

  it('fails when there are fewer', () => {
    expect(() => findNthWidgetUuid(html, 'T1_EJERCICIO', 2)).toThrow(
      'widget T1_EJERCICIO not found',
    )
  })
})
