import { describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../http/types/HttpClient'
import { postM036Event } from '../taxAddress/fetchers/postM036Event'
import type { M036Session } from '../taxAddress/types/M036Session'
import { fillInactivity } from './fillInactivity'

vi.mock('../taxAddress/fetchers/postM036Event', () => ({
  postM036Event: vi.fn(async () => Promise.resolve('{"rs":[]}')),
}))

const html = [
  "['c','u140',{id:'T1_MOD_DEJAR_DE_EJERCER_140'}]",
  "['d','u141',{format:'dd/MM/yyyy',id:'T1_MOD_FECHA_CESE_141'}]",
  "['t','uL',{id:'T1_LUGAR'}]['t','uC',{id:'T1_FIRMA_EN_CALIDAD'}]['t','uF',{id:'T1_FIRMADO'}]",
].join('')

describe('fillInactivity', () => {
  it('ticks casilla 140, dates casilla 141 and signs', async () => {
    const client: HttpClient = { request: vi.fn(), cookie: () => undefined }
    const session: M036Session = { client, desktopId: 'D', html, blobs: [html] }

    await fillInactivity(session, {
      nif: 'B00000000',
      fecha: '31/10/2026',
      lugar: 'Madrid',
      firmado: 'GARCIA ANA',
      calidad: 'Representante',
      validate: true,
      confirm: false,
    })

    const events = vi.mocked(postM036Event).mock.calls.map(([, , e]) => e)
    expect(events.map((event) => event.uuid)).toEqual([
      'u140',
      'u141',
      'uL',
      'uC',
      'uF',
    ])
    expect(events[1]?.data).toMatchObject({ value: '2026.10.31.12.0.0.0' })
  })
})
