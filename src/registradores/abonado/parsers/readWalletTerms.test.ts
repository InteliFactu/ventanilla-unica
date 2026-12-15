import { describe, expect, it } from 'vitest'

import { readWalletTerms } from './readWalletTerms'

const text = `Para poder usar la Cartera virtual se requerirá del ingreso en el mismo de una cantidad
mínima, 150€.
Si la creación de la Cartera virtual no es confirmada en un periodo razonable de tiempo
se cancelará la solicitud y se devolverá el dinero.
Los ingresos en la Cartera virtual podrán realizarse mediante tarjetas de crédito/débito que se apoyen
en el circuito Visa, MasterCard, American Express o a través de PayPal, de acuerdo con lo estipulado.
El usuario podrá solicitar en todo momento el reembolso del saldo disponible en su Cartera virtual.
Dicho reembolso se efectuará en la tarjeta bancaria utilizada para su primera carga de saldo.`

describe('readWalletTerms', () => {
  it('reads the minimum, the load methods, the cancellation and the refund', () => {
    const terms = readWalletTerms(text)
    expect(terms.minimumEur).toBe(150)
    expect(terms.loadMethods).toContain(
      'Visa, MasterCard, American Express o a través de PayPal',
    )
    expect(terms.cancellation).toContain('se devolverá el dinero')
    expect(terms.refund).toContain('primera carga de saldo')
  })

  it('answers nothing for a text without section 11.7', () => {
    expect(readWalletTerms('nada').minimumEur).toBeUndefined()
  })
})
