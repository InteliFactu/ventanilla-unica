import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import type { HttpClient } from '../../http/types/HttpClient'
import { buildModel111File } from '../../tools/model111/buildModel111File'
import { accountPaymentAnswer } from '../accountPayment/fixtures/accountPaymentAnswer'
import { misPagosHistoryHtml } from '../accountPayment/fixtures/misPagosHistoryHtml'
import { present111 } from './present111'

const nif = 'B12345674'
const nrc = '1110000000000XYZ123456'
const file = Buffer.from(
  buildModel111File({
    nif,
    nombre: 'TEST SL',
    ejercicio: '2025',
    periodo: '4T',
    trabajo: '1/100,00/20,00',
    actividades: '1/200,00/30,00',
    complementaria: '1110000000001',
    anterior: '10,00',
  }),
)
const widget = (id: string): string => `'w','u${id}',{id:'${id}'}`
const html = [
  "dt:'z_test'",
  "label:'Presentador Empresa'",
  "'zul.inp.Comboitem','q',{label:'Cuarto Trimestre'}",
  "'zul.wgt.Button','validate',{label:'Validar declaraci'}",
  ...[
    'opcion1',
    'btnAceptar',
    'T1_NIF',
    'T1_APELLIDOS',
    'T1_EJERCICIO',
    'T1_PERIODO',
    'T0100001',
    'T0100002',
    'T0100003',
    'T0100007',
    'T0100008',
    'T0100009',
    'T1_COMPLEMENTARIA',
    'T0100029',
    'T1_JUSTIFICANTE',
    'btnPagarModal',
  ].map(widget),
].join('\n')
const payment = `'zul.wgt.Button','exp',{label:'Exportar'}\n{id:'ImporteResultado',_value:'40,00'} {id:'formasDePago',_value:'A ingresar'} {id:'T1_IMPORTE',_value:'40,00'} ${widget('T1_NRC')} ${widget('compFirmaDeclaracionReferencia')} 'zul.wgt.Button','launch',{id:'boton',label:'Firmar y Enviar'}`
const history = misPagosHistoryHtml()
  .replace('Liquidación', 'Autoliquidación')
  .replace('>010<', '>111/2025/4T<')
  .replace('3,00', '40,00')
  .replace('010000000002BXYZ123456', nrc)
const dialog = `${widget('ventanaDialogoFirma')} {sclass:' notraducir',value:'${nif} TEST'} {sclass:'text-primary negrita',value:'en Nombre de'} {sclass:' notraducir',value:'${nif} TEST'} {sclass:'dlgfir_decla',value:'${file.toString()}'} ${widget('chAceptar')} ${widget('btnAceptarEnvio')}`
const portal = (panel = payment, signature = dialog) => {
  const request = vi.fn<HttpClient['request']>()
  for (const text of [
    'session',
    html,
    '',
    '',
    '',
    '',
    '',
    "value:'00000' content:'No existen errores.'",
    panel,
    '"download",["/wlpl/OV17-M111/zkau/view/sample"]',
    file.toString(),
    history,
    '',
    signature,
    '',
    "\\/wlpl\\/example?CSV=TEST123456789012'",
    '%PDF-1.7',
  ])
    request.mockResolvedValueOnce(
      accountPaymentAnswer(
        text.startsWith('%PDF') || text.startsWith('<T')
          ? text
          : '"rs" ' + text,
      ),
    )
  request.mockResolvedValue(accountPaymentAnswer(''))
  return { request, cookie: () => undefined }
}

describe('OV17-M111', () => {
  it('stops at the NRC field without a payment', async () => {
    const client = portal()
    await expect(
      present111(client, file, {}, [nif, 'Test']),
    ).resolves.toMatchObject({
      executed: false,
      plan: { result: '40,00', nrcField: 'T1_NRC' },
    })
    expect(client.request).toHaveBeenCalledTimes(11)
  })
  it('stops at the dialog with a verified payment', async () => {
    const client = portal()
    await expect(
      present111(client, file, { nrc }, [nif, 'Test']),
    ).resolves.toMatchObject({ executed: false, stoppedAt: 'Signature dialog' })
    expect(client.request).toHaveBeenCalledTimes(14)
  })
  it('rejects a changed amount or signature payload', async () => {
    await expect(
      present111(portal(payment.replace('40,00', '50,00')), file, {}, [
        nif,
        'Test',
      ]),
    ).rejects.toThrow(/amount/)
    await expect(
      present111(
        portal(payment, dialog.replace('TEST SL', 'FAKE SL')),
        file,
        { nrc },
        [nif, 'Test'],
      ),
    ).rejects.toThrow(/differs/)
  })
  it('refuses a confirmed submission without NRC before opening the form', async () => {
    const client = portal()
    await expect(
      present111(client, file, { confirmar: 'si' }, [nif, 'Test']),
    ).rejects.toThrow(/NRC/)
    expect(client.request).not.toHaveBeenCalled()
  })
  it('signs once and writes the receipt only on confirmation', async () => {
    const client = portal()
    const out = await mkdtemp(join(tmpdir(), 'receipt-'))
    try {
      await expect(
        present111(client, file, { nrc, out, confirmar: 'si' }, [nif, 'Test']),
      ).resolves.toMatchObject({ executed: true })
      expect(client.request.mock.calls[15]?.[1]?.form?.['uuid_0']).toBe(
        'ubtnAceptarEnvio',
      )
      // eslint-disable-next-line security/detect-non-literal-fs-filename -- synthetic receipt directory
      expect(await readFile(join(out, '111-2025-4T.pdf'), 'utf8')).toBe(
        '%PDF-1.7',
      )
    } finally {
      await rm(out, { recursive: true })
    }
  })
})
