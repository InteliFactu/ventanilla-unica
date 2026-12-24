import { describe, expect, it, vi } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { justiciaUrls } from '../session/justiciaUrls'
import { listJusticiaExpedientes } from './listJusticiaExpedientes'

vi.mock('../session/loginWithCertificate', () => ({
  loginWithCertificate: vi.fn(),
}))

const answering = (body: string) =>
  scriptedClient(htmlResponse(justiciaUrls.expedientes, body))

describe('listJusticiaExpedientes', () => {
  it('lists the cards of the page', async () => {
    const result = await listJusticiaExpedientes(
      answering(
        '<a class="cj-card" href="/expedientes?_carjusmisprocedimientosmodule_idExpediente=0"><span class="cj-card__key">Procedimiento: </span> <span class="cj-card__val">MON 0000002/2026</span></a>',
      ),
    )
    expect(result.expedientes).toHaveLength(1)
    expect(result.notes).toHaveLength(1)
  })

  it('refuses a page that is not the list', async () => {
    await expect(
      listJusticiaExpedientes(answering('<h1>Portal en mantenimiento</h1>')),
    ).rejects.toThrow(/unexpected page instead of the expedientes list/)
  })

  it('asks to confirm a list page without cards', async () => {
    const result = await listJusticiaExpedientes(
      answering('<div id="p_p_id_carjusmisprocedimientosmodule_"></div>'),
    )
    expect(result.expedientes).toEqual([])
    expect(result.notes[0]).toMatch(/confirm it at carpeta\.justicia\.es/)
  })
})
