import { describe, expect, it } from 'vitest'

import type { ActivitiesRequest } from '../types/ActivitiesRequest'
import { activitiesProblems } from './activitiesProblems'

const request: ActivitiesRequest = {
  nif: '00000000T',
  actividades: [
    {
      tipo: 'A05',
      seccion: '2',
      epigrafe: '763',
      descripcion: 'Programadores y Analistas de Informática',
    },
  ],
  fecha: '02/11/2026',
  provincia: 'CACERES',
  municipio: 'CÁCERES',
  lugar: 'CACERES',
  firmado: 'GARCIA ANA',
  calidad: 'Interesado',
  validate: false,
  confirm: false,
}

describe('activitiesProblems', () => {
  it('accepts a complete request', () => {
    expect(activitiesProblems(request)).toEqual([])
  })

  it('names every invalid option', () => {
    const problems = activitiesProblems({
      ...request,
      fecha: '2026-11-02',
      municipio: '',
      actividades: [
        { tipo: 'X', seccion: '4', epigrafe: '7', descripcion: '' },
      ],
    })
    expect(problems).toHaveLength(6)
    expect(problems.join('\n')).toContain('--fecha')
    expect(problems.join('\n')).toContain('--actividades entry 1')
  })

  it('refuses an impossible date and a wrong control character', () => {
    expect(
      activitiesProblems({ ...request, nif: '00000000A', fecha: '31/02/2026' }),
    ).toEqual([
      expect.stringContaining('--nif 00000000A is not a valid NIF'),
      expect.stringContaining('--fecha must be a calendar date'),
    ])
  })

  it('refuses a capacity the form does not offer', () => {
    expect(
      activitiesProblems({ ...request, calidad: 'Administrador' }),
    ).toEqual([
      '--calidad must be one of Representante, Apoderado, Interesado, Sucesor.',
    ])
  })

  it('needs at least one activity', () => {
    expect(activitiesProblems({ ...request, actividades: [] })).toEqual([
      '--actividades is required.',
    ])
  })
})
