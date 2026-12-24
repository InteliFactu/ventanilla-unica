import { describe, expect, it } from 'vitest'

import { readRequestOutcome } from './readRequestOutcome'

describe('readRequestOutcome', () => {
  it('returns the success sentence', () => {
    expect(
      readRequestOutcome(
        '<p>La petición de cambio de email ha sido realizada con éxito.</p>',
      ),
    ).toBe('La petición de cambio de email ha sido realizada con éxito.')
  })

  it('throws with the error box text', () => {
    expect(() =>
      readRequestOutcome(
        '<div class="errorMessage"><li>El identificador no existe</li></div>',
      ),
    ).toThrow('refused the email change: El identificador no existe')
  })

  it('does not take a denied success for a success', () => {
    expect(() =>
      readRequestOutcome(
        '<div class="error">La petici&oacute;n no ha sido realizada con &eacute;xito.</div>',
      ),
    ).toThrow('refused the email change')
  })

  it('calls the outcome unknown when there is no error box', () => {
    expect(() => readRequestOutcome('<p>Algo inesperado</p>')).toThrow(
      /may or may not have been filed.*Algo inesperado/,
    )
  })
})
