import { vi } from 'vitest'
import type { HttpClient } from '../../../http/types/HttpClient'
import type { HttpRequestOptions } from '../../../http/types/HttpRequestOptions'
import { zkTestButton } from '../../selfAssessmentDraft/fixtures/zkTestButton'
import { model200File } from './model200File'

/** A fake AEAT for `present200`: the FWSO-FW25 form, its answers per pressed button, and the receipt. */
export const model200FakeClient = ({
  kind = 'Aviso',
  result = '0,00',
  signed = model200File('99900000000000000001'),
  receiptUrl = '/wlpl/FWSO-FW25/soda/zkau/view/d/u/r.pdf',
} = {}) => {
  const page = `dt:'z_d1' ${zkTestButton('imp', "sclass:'cmd__importacion'")}`
  const form = [
    zkTestButton('no', "id:'btAceptar'"),
    zkTestButton('val', "id:'boton',sclass:'cmd__validar'"),
    zkTestButton('pre', "id:'btVistaPrevia'"),
    zkTestButton('pag', "id:'btnPagarModal'"),
    "{id:'winDlgAvisoImportacion'} ha terminado con",
    zkTestButton('ok', "id:'btAceptar'"),
  ].join(' ')
  const party = String.raw`['zul.wgt.Label','p',{sclass:'notraducir',value:'B12345674 TEST SL'},{},[]]`
  const clicks: Record<string, string> = {
    val: `zclass:'lineasTablaErrores'},{},[['i',{tooltiptext:'${kind}'}],['zul.wgt.Label','a',{value:'1'}],['zul.wgt.Label','b',{value:'40319'}],['zul.wgt.Label','c',{value:'text'}]]`,
    pre: "src:'/wlpl/FWSO-FW25/soda/zkau/view/d/u/PDFborrador.pdf'",
    pag: `['zul.inp.Textbox','res',{id:'ImporteResultado',_value:'${result}'}] ['zul.inp.Combobox','fdp',{id:'formasDePago'}] ['zul.inp.Comboitem','zero',{label:'Resultado cero'}] ${zkTestButton('fe', "sclass:'cmd__firmarEnviar'")}`,
    fe: `{id:'ventanaDialogoFirma'} ${party} ${party} ['zul.wgt.Label','d',{sclass:'dlgfir_decla',value:'${signed.replaceAll('</', String.raw`<\/`)}'}] ['zul.wgt.Checkbox','chk',{id:'chAceptar'}] ${zkTestButton('env', "id:'btnAceptarEnvio'")}`,
    env: `['zul.wgt.Label','j',{value:'Justificante 2000000000000'}] '${receiptUrl}'`,
  }
  const text = (url: string, form_: Record<string, string> = {}): string => {
    if (url.endsWith('/index.zul')) return page
    if (form_['cmd_0'] === 'onUpload') return form
    return clicks[form_['uuid_0'] ?? ''] ?? ''
  }
  const request = vi.fn<HttpClient['request']>(
    async (url: string, options?: HttpRequestOptions) =>
      Promise.resolve({
        status: 200,
        url,
        headers: {},
        body: Buffer.from('%PDF-1.4'),
        text: text(url, options?.form),
      }),
  )
  return {
    client: { request, cookie: () => undefined } satisfies HttpClient,
    request,
  }
}
