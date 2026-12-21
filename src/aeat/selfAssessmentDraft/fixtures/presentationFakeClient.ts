import { vi } from 'vitest'

import type { HttpClient } from '../../../http/types/HttpClient'
import type { HttpRequestOptions } from '../../../http/types/HttpRequestOptions'
import { paidHistoryHtml } from './paidHistoryHtml'
import { signatureDialogAnswer } from './signatureDialogAnswer'
import { zeroPaymentWindow } from './zeroPaymentWindow'
import { zkTestButton } from './zkTestButton'

/**
 * A fake AEAT for `presentSelfAssessment`: the presentation form, its ZK
 * answers per pressed button, and MisPagos. The signature dialog is for
 * `declarant` and signs a page 01 of declaration `type`.
 */
export const presentationFakeClient = (
  declarant: string,
  paymentWindow = zeroPaymentWindow,
  history = paidHistoryHtml(),
  type = 'I',
) => {
  const page = [
    String.raw`dt:'z_d1'`,
    zkTestButton('imp', "sclass:'cmd__importacion'"),
    zkTestButton('val', "sclass:'cmd__validar'"),
    zkTestButton('pre', "sclass:'cmd__aeatPresentarBorrador'"),
    zkTestButton('pag', "id:'btnPagarModal',sclass:'btnPresentar'"),
  ].join(' ')
  const correcto = String.raw`zclass:'lineasTablaErrores'},{},[['zul.wgt.Image','i',{tooltiptext:'Aviso'},{},[]],['zul.wgt.Label','a',{value:'1'},{},[]],['zul.wgt.Label','b',{value:'31190'},{},[]],['zul.wgt.Label','c',{value:'text'},{},[]]]`
  const clicks: Record<string, string> = {
    val: correcto,
    pag: paymentWindow,
    fe: `{id:'winAdvertenciaWarning'} ${zkTestButton('wsi', "id:'wsi'")}`,
    wsi: signatureDialogAnswer(declarant, type),
    env: String.raw`zAu.send(new zk.Event(zk.Desktop._dt,'onPresenvali',[{"r":"1"}]))`,
  }
  const presented = String.raw`['zul.wgt.Label','j',{value:'Justificante 3030000000000'},{},[]] '/wlpl/x.pdf'`
  const byCommand = (form: Record<string, string>): string => {
    if (form['cmd_0'] === 'onClick') return clicks[form['uuid_0'] ?? ''] ?? ''
    if (form['cmd_0'] === 'onPresenvali') return presented
    return correcto
  }
  const text = (url: string, options?: HttpRequestOptions): string => {
    if (url.includes('/CONT/index.zul?')) return page
    if (url.includes('OVPP-PAGO/MisPagos')) return history
    return byCommand(options?.form ?? {})
  }
  const request = vi.fn<HttpClient['request']>(
    async (url: string, options?: HttpRequestOptions) =>
      Promise.resolve({
        status: 200,
        url: 'https://www1.agenciatributaria.gob.es/x',
        headers: {},
        body: Buffer.alloc(0),
        text: text(url, options),
      }),
  )
  return {
    client: { request, cookie: () => undefined } satisfies HttpClient,
    request,
  }
}
