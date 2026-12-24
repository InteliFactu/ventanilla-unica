import { describe, expect, it, vi } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import type { HttpClient } from '../../http/types/HttpClient'
import { loginWithCertificate } from '../session/loginWithCertificate'
import { readVehicles } from './readVehicles'

vi.mock('../session/loginWithCertificate')

const page = (rows: string): string =>
  `<title>Mis vehículos</title><table class="table tabla-vehiculos"><thead><tr><th>Matrícula</th></tr></thead><tbody>${rows}</tbody></table><table id="tabla_vmps"><tr><td data-th="Nº de placa">X</td></tr></table>`

describe('readVehicles', () => {
  it('reads every vehicle row and ignores the VMP table', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue(
      htmlResponse(
        'https://sede.dgt.gob.es/es/mi_dgt/mis-vehiculos/',
        page(
          '<tr><td data-th="Matrícula"><a href="#"> 0000AAA</a></td><td data-th="Matriculación"> 01/01/2010</td><td data-th="Marca"> MARCA</td><td data-th="Modelo"> MODELO 1 &amp; 2</td><td data-th="Combustible"> DIESEL</td></tr>',
        ),
      ),
    )
    await expect(readVehicles(scriptedClient())).resolves.toEqual([
      {
        matricula: '0000AAA',
        matriculacion: '01/01/2010',
        marca: 'MARCA',
        modelo: 'MODELO 1 & 2',
        combustible: 'DIESEL',
      },
    ])
  })

  it('adds each vehicle detail page when asked', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue(
      htmlResponse(
        'https://sede.dgt.gob.es/es/mi_dgt/mis-vehiculos/',
        page(
          '<tr><td data-th="Matrícula"><a href="/es/mi_dgt/mis-vehiculos/detalle-vehiculo/?matricula=0000AAA&amp;ts=1&amp;token=t"> 0000AAA</a></td><td data-th="Matriculación"> 01/01/2010</td><td data-th="Marca"> MARCA</td><td data-th="Modelo"> MODELO</td><td data-th="Combustible"> DIESEL</td></tr>',
        ),
      ),
    )
    const request = vi
      .fn<HttpClient['request']>()
      .mockResolvedValue(
        htmlResponse(
          'https://sede.dgt.gob.es/es/mi_dgt/mis-vehiculos/detalle-vehiculo/',
          '<h4 class="col subtitle">Km última ITV</h4></div><p class="x"> 123456</p>',
        ),
      )
    const client: HttpClient = { request, cookie: () => undefined }
    const [vehicle] = await readVehicles(client, true)
    expect(vehicle?.detalle).toEqual({
      campos: { 'Km última ITV': '123456' },
      avisos: [],
    })
    expect(request).toHaveBeenCalledWith(
      'https://sede.dgt.gob.es/es/mi_dgt/mis-vehiculos/detalle-vehiculo/?matricula=0000AAA&ts=1&token=t',
      { referer: 'https://sede.dgt.gob.es/es/mi_dgt/mis-vehiculos/' },
    )
  })

  it('fails on a page that is not Mis vehiculos', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue(
      htmlResponse('https://sede.dgt.gob.es/x', '<html></html>'),
    )
    await expect(readVehicles(scriptedClient())).rejects.toThrow('is not')
  })

  it('fails without the vehicle table rather than report none', async () => {
    vi.mocked(loginWithCertificate).mockResolvedValue(
      htmlResponse('https://sede.dgt.gob.es/x', '<title>Mis vehículos</title>'),
    )
    await expect(readVehicles(scriptedClient())).rejects.toThrow(
      'no vehicle table',
    )
  })
})
