import { describe, expect, it } from 'vitest'

import { parseWithdrawalAlerts } from './parseWithdrawalAlerts'

describe('parseWithdrawalAlerts', () => {
  it('is empty when the alert block is empty or absent', () => {
    expect(
      parseWithdrawalAlerts("<div id='idDivAlertas' class='x'></div><p>ok</p>"),
    ).toBe('')
    expect(parseWithdrawalAlerts('<p>ok</p>')).toBe('')
  })

  it('returns the alert text', () => {
    expect(
      parseWithdrawalAlerts(
        "<div id='idDivAlertas' class='x'><ul><li>Declaraci&oacute;n ya dada de baja</li></ul></div>",
      ),
    ).toBe('Declaración ya dada de baja')
  })
})
