/* eslint-disable security/detect-non-literal-fs-filename -- every path is one this test built under its own temp dir */
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { htmlResponse } from '../../http/fixtures/htmlResponse'
import { scriptedClient } from '../../http/fixtures/scriptedClient'
import { deferralDataScreen } from './fixtures/deferralDataScreen'
import { deferralEntryPage } from './fixtures/deferralEntryPage'
import { requestAeatDeferral } from './requestAeatDeferral'

const nif = 'B00000000'
const iban = 'ES0000000000000000001234'
const request = {
  nif,
  deuda: 'A0000000000000001',
  importe: '427,66',
  plazos: 8,
  primerPlazo: '20-02-2030',
}
const accepted =
  '<p>Solicitud registrada. Número de registro: RGE000000002030</p>'
const pages = (answer = accepted): ReturnType<typeof scriptedClient> =>
  scriptedClient(
    htmlResponse('x', deferralEntryPage(nif)),
    htmlResponse('x', deferralDataScreen(nif, iban)),
    htmlResponse('x', answer),
  )

describe('requestAeatDeferral', () => {
  it('stops at the data screen without --confirmar si', async () => {
    const client = pages()
    const result = await requestAeatDeferral(client, request, false)
    expect(result.executed).toBe(false)
    expect(result.plan[2]).toContain('ending 1234')
    expect(client.request.mock.calls).toHaveLength(2)
  })

  it('signs the request with firma básica, exemption and own account', async () => {
    const client = pages()
    const result = await requestAeatDeferral(client, request, true)
    expect(result.receipt).toEqual({
      csv: undefined,
      registro: 'RGE000000002030',
      text: 'Solicitud registrada. Número de registro: RGE000000002030',
    })
    const sent = client.request.mock.calls[2]?.[1]?.form ?? {}
    expect(sent).toMatchObject({
      fAccion: 'cclatanr',
      'DEUDA-0': 'A0000000000000001',
      'IMPORTE-0': '427,66',
      'DEUDA-1': '',
      valorRbotonCapturaGara: 'EX',
      P_DOMICILIA: 'on',
      'P-CODENTI': '0000',
      'P-CODCCC': '0000001234',
      'P-NUMPZOS': '8',
      'P-FCHPRIMER': '20-02-2030',
      FIRNIF: nif,
      FIR: 'FirmaBasica',
    })
    expect(sent['motivo']).toContain('situacion economico-financiera')
    expect(sent).not.toHaveProperty('P-APORTAGARA')
  })

  it.each([
    '<p>Errores detectados: la solicitud NO ha sido presentada</p>',
    deferralDataScreen(nif, iban),
    '',
  ])(
    'reports an answer without proof as unknown and keeps it: %#',
    async (answer) => {
      const out = await mkdtemp(join(tmpdir(), 'aplazamiento-'))
      try {
        await expect(
          requestAeatDeferral(pages(answer), request, true, out),
        ).rejects.toThrow(
          /may or may not be requested; check "Mis Expedientes".*answer kept in .*aeat-aplazamiento-A0000000000000001\.html/s,
        )
        expect(await readdir(out)).toEqual([
          'aeat-aplazamiento-A0000000000000001.html',
        ])
      } finally {
        await rm(out, { recursive: true, force: true })
      }
    },
  )

  it('refuses a form opened for another holder', async () => {
    const client = pages()
    await expect(
      requestAeatDeferral(client, { ...request, nif: 'B11111111' }, true),
    ).rejects.toThrow(/not B11111111/)
    expect(client.request.mock.calls).toHaveLength(2)
  })
})
