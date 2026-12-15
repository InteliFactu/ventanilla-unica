import { describe, expect, it, vi } from 'vitest'

import type { HttpClient } from '../../http/types/HttpClient'
import type { HttpRequestOptions } from '../../http/types/HttpRequestOptions'
import type { HttpResponse } from '../../http/types/HttpResponse'
import { misPagosHistoryHtml } from '../accountPayment/fixtures/misPagosHistoryHtml'
import { presentSelfAssessment } from './presentSelfAssessment'

const answer = (text: string): HttpResponse => ({
  status: 200,
  url: 'https://www1.agenciatributaria.gob.es/x',
  headers: {},
  body: Buffer.alloc(0),
  text,
})

const button = (uuid: string, attrs: string): string =>
  String.raw`['zul.wgt.Button','${uuid}',{${attrs}},{},[]]`
const page = [
  String.raw`dt:'z_d1'`,
  button('imp', "sclass:'cmd__importacion'"),
  button('val', "sclass:'cmd__validar'"),
  button('pre', "sclass:'cmd__aeatPresentarBorrador'"),
  button('pag', "id:'btnPagarModal',sclass:'btnPresentar'"),
].join(' ')
const correcto = String.raw`zclass:'lineasTablaErrores'},{},[['zul.wgt.Image','i',{tooltiptext:'Aviso'},{},[]],['zul.wgt.Label','a',{value:'1'},{},[]],['zul.wgt.Label','b',{value:'31190'},{},[]],['zul.wgt.Label','c',{value:'text'},{},[]]]`
const payment = [
  String.raw`['zul.inp.Textbox','res',{id:'ImporteResultado',_value:'-1.109,76'},{},[]]`,
  String.raw`['zul.inp.Combobox','fdp',{id:'formasDePago',_value:'A compensar'},{},[]]`,
  button('fe', "id:'boton',sclass:'cmd__firmarEnviar'"),
].join(' ')
const positive = [
  String.raw`['zul.inp.Textbox','res',{id:'ImporteResultado',_value:'81,20'},{},[]]`,
  String.raw`['zul.inp.Combobox','fdp',{id:'formasDePago',_value:'A ingresar'},{},[]]`,
  String.raw`['zul.inp.Textbox','nrcw',{id:'T1_NRC'},{},[]]`,
  button('fe', "id:'boton',sclass:'cmd__firmarEnviar'"),
].join(' ')
const nrc = '3030000000000XYZ123456'
const paid = misPagosHistoryHtml()
  .replace('Liquidación', 'Autoliquidación')
  .replace('>010<', '>303/2025/1T<')
  .replace('3,00', '81,20')
  .replace('010000000002BXYZ123456', nrc)
const warning = `{id:'winAdvertenciaWarning'} ${button('wsi', "id:'wsi'")}`
const party = (value: string): string =>
  String.raw`['zul.wgt.Label','p',{sclass:'colorAzulCorp notraducir',value:'${value}'},{},[]]`
const dialog = (declarant: string): string =>
  [
    String.raw`{id:'ventanaDialogoFirma'}`,
    party('00000000T PERSONA DE PRUEBA'),
    party(`${declarant} EMPRESA DE PRUEBA`),
    String.raw`['zul.wgt.Label','d',{sclass:'dlgfir_decla',value:'<T303020251T0000> ${declarant}'},{},[]]`,
    String.raw`['zul.wgt.Checkbox','chk',{id:'chAceptar'},{},[]]`,
    button('env', "id:'btnAceptarEnvio',sclass:'firmarEnviar'"),
  ].join(' ')
const receipt = String.raw`zAu.send(new zk.Event(zk.Desktop._dt,'onPresenvali',[{"r":"1"}]))`
const presented = String.raw`['zul.wgt.Label','j',{value:'Justificante 3030000000000'},{},[]] '/wlpl/x.pdf'`

const fakeClient = (
  declarant: string,
  paymentWindow = payment,
  history = paid,
) => {
  const clicks: Record<string, string> = {
    val: correcto,
    pag: paymentWindow,
    fe: warning,
    wsi: dialog(declarant),
    env: receipt,
  }
  const byCommand = (form: Record<string, string>): string => {
    if (form['cmd_0'] === 'onClick') return clicks[form['uuid_0'] ?? ''] ?? ''
    if (form['cmd_0'] === 'onPresenvali') return presented
    return correcto
  }
  const request = vi.fn<HttpClient['request']>(
    async (url: string, options?: HttpRequestOptions) =>
      Promise.resolve(
        answer(
          url.includes('/CONT/index.zul?')
            ? page
            : url.includes('OVPP-PAGO/MisPagos')
              ? history
              : byCommand(options?.form ?? {}),
        ),
      ),
  )
  return {
    client: { request, cookie: () => undefined } satisfies HttpClient,
    request,
  }
}

const holderPage = `<T30301000> CB12345678${'EMPRESA DE PRUEBA'.padEnd(80)}`
const file = Buffer.from(`<T303020251T0000><AUX>${holderPage}`, 'latin1')
const sent = (request: ReturnType<typeof fakeClient>['request']): unknown[] =>
  request.mock.calls.map(([, o]) => o?.form?.['uuid_0'] ?? o?.form?.['cmd_0'])

describe('presentSelfAssessment', () => {
  it('stops at the signature dialog and files nothing without confirmation', async () => {
    const { client, request } = fakeClient('B12345678')
    const result = await presentSelfAssessment(client, file, false)
    expect(result.executed).toBe(false)
    expect(result.plan).toEqual([
      'resultado -1.109,76, forma de pago A compensar',
      'signed by 00000000T PERSONA DE PRUEBA on behalf of B12345678 EMPRESA DE PRUEBA',
    ])
    expect(sent(request)).toEqual(
      expect.arrayContaining(['val', 'pag', 'fe', 'wsi']),
    )
    expect(sent(request)).not.toContain('chk')
    expect(sent(request)).not.toContain('env')
    expect(sent(request)).not.toContain('onPresenvali')
  })

  it('ticks Conforme, sends once and echoes onPresenvali when confirmed', async () => {
    const { client, request } = fakeClient('B12345678')
    const result = await presentSelfAssessment(client, file, true)
    expect(result.executed).toBe(true)
    expect(sent(request).filter((uuid) => uuid === 'env')).toHaveLength(1)
    const echo = request.mock.calls.find(
      ([, o]) => o?.form?.['cmd_0'] === 'onPresenvali',
    )?.[1]?.form
    expect(echo).toMatchObject({ data_0: '{"":[{"r":"1"}]}' })
    expect(echo).not.toHaveProperty('uuid_0')
    expect(result.receipt?.labels).toContain('Justificante 3030000000000')
    expect(result.receipt?.urls).toContain('/wlpl/x.pdf')
  })

  it('refuses to sign a dialog for another declarant', async () => {
    const { client, request } = fakeClient('A87654321')
    await expect(presentSelfAssessment(client, file, true)).rejects.toThrow(
      'signature dialog is for A87654321',
    )
    expect(sent(request)).not.toContain('env')
  })

  it('keeps the zero-result path free of NRC handling', async () => {
    const { client, request } = fakeClient('B12345678')
    await presentSelfAssessment(client, file, false)
    expect(
      request.mock.calls.some(([, o]) => o?.form?.['cmd_0'] === 'onChange'),
    ).toBe(false)
    await expect(
      presentSelfAssessment(client, file, false, { nrc }),
    ).rejects.toThrow('only applies')
  })

  it('stops a positive result without NRC and refuses to confirm it', async () => {
    const { client, request } = fakeClient('B12345678', positive)
    const dry = await presentSelfAssessment(client, file, false)
    expect(dry.executed).toBe(false)
    expect(dry.plan).toEqual(['resultado 81,20, forma de pago A ingresar'])
    expect(dry.notes.join(' ')).toContain('NRC is needed')
    await expect(presentSelfAssessment(client, file, true)).rejects.toThrow(
      '--nrc',
    )
    expect(sent(request)).not.toContain('fe')
    expect(sent(request)).not.toContain('env')
  })

  it('enters the verified NRC before pressing Firmar y Enviar', async () => {
    const { client, request } = fakeClient('B12345678', positive)
    const result = await presentSelfAssessment(client, file, false, { nrc })
    expect(result.executed).toBe(false)
    const calls = request.mock.calls.map(([, o]) => o?.form)
    const change = calls.findIndex((f) => f?.['cmd_0'] === 'onChange')
    expect(calls[change]).toMatchObject({
      uuid_0: 'nrcw',
      data_0: JSON.stringify({ value: nrc, start: nrc.length }),
    })
    expect(change).toBeGreaterThan(-1)
    expect(change).toBeLessThan(calls.findIndex((f) => f?.['uuid_0'] === 'fe'))
  })

  it('refuses an NRC that is not in MisPagos, or has a bad format', async () => {
    const { client, request } = fakeClient(
      'B12345678',
      positive,
      misPagosHistoryHtml(),
    )
    await expect(
      presentSelfAssessment(client, file, true, { nrc }),
    ).rejects.toThrow('NRC does not match')
    await expect(
      presentSelfAssessment(client, file, true, {
        nrc: '1110000000000XYZ123456',
      }),
    ).rejects.toThrow('Invalid modelo 303 NRC')
    expect(sent(request)).not.toContain('fe')
  })
})
