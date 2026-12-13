import type { HttpClient } from '../../../../http/types/HttpClient'
import { staPageUrl } from '../../../session/staPageUrl'

/**
 * POST the padrón page's IMPRIMIR event to GetDocumentServlet, as the page's
 * `callWidgetEventExecuteOn` does (it submits `webAppPageForm` to that action
 * in a new tab). UNTESTED LIVE: this request issues the certificate, so it
 * has only been derived from the page script, never sent.
 */
export const fetchStaPadronCertificate = async (
  client: HttpClient,
  origin: string,
  hiddenFields: Readonly<Record<string, string>>,
  code: string,
): Promise<Buffer> => {
  const response = await client.request(
    `${origin}/sta/docs/GetDocumentServlet`,
    {
      method: 'POST',
      form: {
        ...hiddenFields,
        eventScreenId: 'DATOS_HABITANTE',
        eventObject: 'BOTON',
        eventAction: 'IMPRIMIR',
        eventArguments: code,
        eventComponent: '',
      },
      referer: staPageUrl(origin, 'DATOS_HABITANTE'),
    },
  )
  if (
    response.status !== 200 ||
    !response.body.subarray(0, 5).equals(Buffer.from('%PDF-'))
  )
    throw new Error(
      `${new URL(origin).hostname}: the certificate request did not return a PDF (HTTP ${String(response.status)})`,
    )
  return response.body
}
