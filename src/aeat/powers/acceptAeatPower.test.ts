import { describe, expect, it } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { acceptAeatPower } from './acceptAeatPower'
import { powerListPage } from './fixtures/powerListPage'

const nif = '00000000T'
const id = '2020000000001'
const confirmed = 'Confirmado'
const unconfirmed = 'Sin confirmar'
const base = 'https://www1.agenciatributaria.gob.es/wlpl/ITTI-APOD'
const detailUrl = `${base}/ApoderamientoDetalle?fClave=K1`
const hidden = (name: string, value: string): string =>
  `<input type='hidden' id='${name}' name='${name}' value='${value}' />`
const fields = [
  hidden('fReferencia', id),
  hidden('fTramite', 'GENERALNOT'),
  hidden('fNifPoderdante', 'B00000000'),
  hidden('fNifApoderado', nif),
  hidden('fNombreApoderado', 'TEST HOLDER'),
].join('')
const powerRow = (reference: string, state: string): readonly string[] => [
  `<a href='${detailUrl}'>${reference}</a>`,
  'B00000000',
  'GENERALNOT',
  'Notifications',
  'Todos',
  state,
  '31-12-2030',
  'S',
]
const listPage = (state: string): string =>
  powerListPage(nif, [powerRow(id, state)])
const detail = `<a>Confirmar por parte del Apoderado el poder recibido</a><form id='Form1' method='post'>${fields}</form>`
const screen = `<form method='post' action="${base}/ApoderaConfirmacion">${fields}</form>`

const ok = (url: string, text: string): ReturnType<typeof htmlResponse> =>
  htmlResponse(url, text)

const signedClient = (listAfter: string): ReturnType<typeof scriptedClient> =>
  scriptedClient(
    ok('x', ''),
    ok('x', listPage(unconfirmed)),
    ok(detailUrl, detail),
    ok(`${base}/ApoderaConfirmacion`, screen),
    ok(`${base}/ApoderaConfirmacion`, 'done'),
    ok('x', listAfter),
  )

describe('acceptAeatPower', () => {
  it('plans without posting anything when not confirmed', async () => {
    const client = scriptedClient(
      ok('x', ''),
      ok('x', listPage(unconfirmed)),
      ok(detailUrl, detail),
    )
    await expect(acceptAeatPower(client, nif, id, false)).resolves.toEqual({
      nif,
      id,
      procedure: 'GENERALNOT',
      grantor: 'B00000000',
      applied: false,
      stateAfter: '',
    })
    expect(client.request.mock.calls).toHaveLength(3)
  })

  it('confirms, signs with the basic signature and re-reads the state', async () => {
    const client = signedClient(listPage(confirmed))
    const result = await acceptAeatPower(client, nif, id, true)
    expect(result).toMatchObject({ applied: true, stateAfter: confirmed })
    const sign = client.request.mock.calls[4]
    expect(sign?.[0]).toBe(`${base}/ApoderaConfirmacion`)
    expect(sign?.[1]?.form).toMatchObject({
      FIRNIF: nif,
      FIRNOMBRE: 'TEST HOLDER',
      FIR: 'FirmaBasica',
    })
  })

  it('reads the state from a full page of ten powers', async () => {
    const others = Array.from({ length: 9 }, (_, index) =>
      powerRow(`203000000000${String(index)}`, confirmed),
    )
    const client = signedClient(
      powerListPage(nif, [...others, powerRow(id, confirmed)]),
    )
    await expect(acceptAeatPower(client, nif, id, true)).resolves.toMatchObject(
      { applied: true, stateAfter: confirmed },
    )
  })

  it.each([
    ['still unconfirmed', listPage(unconfirmed), 'says "Sin confirmar"'],
    ['missing', powerListPage(nif, []), 'does not show the power'],
  ])(
    'does not report the acceptance of a power %s afterwards',
    async (_case, page, cause) => {
      const accepted = acceptAeatPower(signedClient(page), nif, id, true)
      await expect(accepted).rejects.toThrow('may or may not be accepted')
      await expect(accepted).rejects.toThrow(cause)
    },
  )

  it('refuses a power that is not listed, or not addressed to --nif', async () => {
    await expect(
      acceptAeatPower(
        scriptedClient(ok('x', ''), ok('x', powerListPage(nif, []))),
        nif,
        id,
        true,
      ),
    ).rejects.toThrow('not in the received')
    await expect(
      acceptAeatPower(
        scriptedClient(
          ok('x', ''),
          ok('x', listPage(unconfirmed)),
          ok(detailUrl, detail),
        ),
        'B11111111',
        id,
        true,
      ),
    ).rejects.toThrow('not addressed')
  })
})
