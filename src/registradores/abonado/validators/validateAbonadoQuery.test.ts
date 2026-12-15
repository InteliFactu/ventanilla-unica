import { describe, expect, it } from 'vitest'

import { validateAbonadoQuery } from './validateAbonadoQuery'

const options = {
  correo: 'oficina@example.com',
  telefono: '600 000 000',
  direccion: 'CALLE EJEMPLO 1',
  'codigo-postal': '10001',
  municipio: 'Cáceres',
  cargo: 'administrador',
  irpf: 'si',
  usuario: 'ejemplo',
}

describe('validateAbonadoQuery', () => {
  it('normalises the options', () => {
    expect(validateAbonadoQuery(options, false)).toMatchObject({
      telefono: '600000000',
      cargo: 'ADMINISTRADOR',
      irpfRetention: true,
    })
  })

  it('requires every field the certificate does not give', () => {
    expect(() =>
      validateAbonadoQuery({ ...options, direccion: '' }, false),
    ).toThrow('--direccion is required')
    expect(() =>
      validateAbonadoQuery({ ...options, irpf: 'quizá' }, false),
    ).toThrow('--irpf takes si or no')
  })

  it('requires the solved captcha to submit', () => {
    expect(() => validateAbonadoQuery(options, true)).toThrow(
      '--captcha is required',
    )
    expect(
      validateAbonadoQuery({ ...options, captcha: 'tok' }, true).captcha,
    ).toBe('tok')
  })
})
