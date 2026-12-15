import { describe, expect, it } from 'vitest'

import { withdrawalDetailHtml } from '../fixtures/withdrawalDetailHtml'
import { parseExpedienteEstado } from './parseExpedienteEstado'

describe('parseExpedienteEstado', () => {
  it('reads the ESTADO of the detail page', () => {
    expect(parseExpedienteEstado(withdrawalDetailHtml())).toBe(
      'DECLARACION CORRECTA',
    )
  })

  it('is undefined without it', () => {
    expect(parseExpedienteEstado('<html></html>')).toBeUndefined()
  })
})
