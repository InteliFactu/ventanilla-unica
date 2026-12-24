import { describe, expect, it, vi } from 'vitest'

import { htmlResponse } from '../../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../../http/fixtures/scriptedClient'
import type { HttpClient } from '../../../http/types/HttpClient'
import { fetchInformativesPage } from './fetchInformativesPage'

const list = "<table id='idtablaExped'></table>"

describe('fetchInformativesPage', () => {
  it('POSTs the consultation form', async () => {
    const request = vi.fn<HttpClient['request']>(async () =>
      Promise.resolve({
        status: 200,
        url: '',
        headers: {},
        body: Buffer.from(list),
        text: list,
      }),
    )
    const client: HttpClient = { request, cookie: () => undefined }

    expect(
      await fetchInformativesPage(client, 'B00000000', {
        modelo: '190',
        ejercicio: '2025',
      }),
    ).toBe(list)
    expect(request).toHaveBeenCalledWith(
      'https://www1.agenciatributaria.gob.es/wlpl/SCGI-DTRA/EntradaInternetServlet',
      {
        method: 'POST',
        form: {
          cmb_ejercicio: '2025',
          cmb_nifdeclarante: 'B00000000',
          MODELO: '190',
          fAccion: '1',
          formEntra: 'formEntra',
        },
      },
    )
  })

  it.each([
    [500, list],
    [200, '<h1>Sesión caducada</h1>'],
  ])('refuses HTTP %i without the list', async (status, text) => {
    const client = scriptedClient({ ...htmlResponse('', text), status })
    await expect(
      fetchInformativesPage(client, 'B00000000', {
        modelo: '190',
        ejercicio: '2025',
      }),
    ).rejects.toThrow('does not mean nothing was filed')
  })
})
