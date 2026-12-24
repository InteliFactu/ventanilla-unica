import { describe, expect, it } from 'vitest'

import type { DeregistrationRequest } from '../types/DeregistrationRequest'
import { deregistrationProblems } from './deregistrationProblems'

const request: DeregistrationRequest = {
  nif: 'E00000000',
  causa: 'disolucion',
  fecha: '31/10/2026',
  sucesores: [
    { nif: '11111111H', nombre: 'GARCIA ANA', porcentaje: '50', cuota: '0,00' },
  ],
  lugar: 'Madrid',
  firmado: 'GARCIA ANA',
  calidad: 'Representante',
  validate: false,
  confirm: false,
}

describe('deregistrationProblems', () => {
  it('accepts a complete request', () => {
    expect(deregistrationProblems(request)).toEqual([])
  })

  it('lists every problem', () => {
    const problems = deregistrationProblems({
      ...request,
      nif: '12345678Z',
      fecha: '2026-10-31',
      sucesores: [{ nif: 'X', nombre: '', porcentaje: 'half', cuota: '1.000' }],
      lugar: '',
      firmado: '',
      calidad: '',
    })
    expect(problems).toHaveLength(9)
  })

  it('refuses a capacity the form does not offer', () => {
    expect(
      deregistrationProblems({ ...request, calidad: 'Administrador' }),
    ).toEqual([
      '--calidad must be one of Representante, Apoderado, Interesado, Sucesor.',
    ])
  })

  it('refuses an impossible date and wrong control characters', () => {
    expect(
      deregistrationProblems({
        ...request,
        nif: 'E00000001',
        fecha: '31/02/2026',
        sucesores: [
          {
            nif: '11111111A',
            nombre: 'GARCIA ANA',
            porcentaje: '50',
            cuota: '0,00',
          },
        ],
      }),
    ).toEqual([
      expect.stringContaining('--nif E00000001 is not a valid NIF'),
      expect.stringContaining('--fecha must be a calendar date'),
      expect.stringContaining('entry 1: the NIF is not valid'),
    ])
  })

  it('asks for sucesores on a disolucion', () => {
    expect(deregistrationProblems({ ...request, sucesores: [] })).toEqual([
      expect.stringContaining('--sucesores'),
    ])
    expect(
      deregistrationProblems({ ...request, causa: 'otras', sucesores: [] }),
    ).toEqual([])
  })
})
