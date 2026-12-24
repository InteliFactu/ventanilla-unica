import { beforeEach, describe, expect, it, vi } from 'vitest'

import { registerActivities } from '../../aeat/activities/registerActivities'
import type { HttpClient } from '../../http/types/HttpClient'
import { aeatActividades } from './aeatActividades'

vi.mock(
  import('../../aeat/activities/registerActivities'),
  async (original) => {
    const actual = await original()
    return { registerActivities: vi.fn(actual.registerActivities) }
  },
)

const request = vi.fn<HttpClient['request']>()
const client: HttpClient = { request, cookie: () => undefined }
const options = {
  nif: '00000000t',
  actividades: 'a05;2;76.3;Programadores',
  fecha: '02/11/2026',
  provincia: 'CACERES',
  municipio: 'CÁCERES',
  lugar: 'CACERES',
  firmado: 'GARCIA ANA',
}

describe('aeatActividades', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    request.mockRejectedValue(new Error('the portal was contacted'))
  })

  it('maps the options into an activities request', async () => {
    await aeatActividades.run(client, options)

    expect(vi.mocked(registerActivities).mock.lastCall?.[1]).toEqual({
      nif: '00000000T',
      actividades: [
        {
          tipo: 'A05',
          seccion: '2',
          epigrafe: '763',
          descripcion: 'Programadores',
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
    })
  })

  it.each([{}, { confirmar: 'no' }, { confirmar: 'yes' }, { validar: 'yes' }])(
    'sends no request with %o',
    async (extra) => {
      const result = await aeatActividades.run(client, { ...options, ...extra })

      expect(result).toMatchObject({ executed: false, notes: [] })
      expect(request).not.toHaveBeenCalled()
    },
  )

  it('does not confirm when only asked to validate', async () => {
    await expect(
      aeatActividades.run(client, { ...options, validar: 'si' }),
    ).rejects.toThrow(/the portal was contacted/)
    expect(vi.mocked(registerActivities).mock.lastCall?.[1]).toMatchObject({
      validate: true,
      confirm: false,
    })
  })

  it('requires --nif', async () => {
    await expect(aeatActividades.run(client, {})).rejects.toThrow(/--nif/)
  })
})
