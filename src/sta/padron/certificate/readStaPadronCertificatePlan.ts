import type { HttpClient } from '../../../http/types/HttpClient'
import { fetchStaPageText } from '../../fetchers/fetchStaPageText'
import { openStaSession } from '../../session/openStaSession'
import { staOrigins } from '../../session/staOrigins'
import { parseStaPadron } from '../parsers/parseStaPadron'
import { parseStaPadronCertificateButtons } from './parsers/parseStaPadronCertificateButtons'
import { staPadronCertificateCodes } from './staPadronCertificateCodes'
import type { StaPadronCertificatePlan } from './types/StaPadronCertificatePlan'
import type { StaPadronCertificateType } from './types/StaPadronCertificateType'

/**
 * Log in, open the padrón page and describe the certificate of `type` the
 * page offers, without pressing anything. Throws when the holder is not
 * registered or the page no longer offers the button.
 */
export const readStaPadronCertificatePlan = async (
  client: HttpClient,
  type: StaPadronCertificateType,
): Promise<StaPadronCertificatePlan> => {
  const origin = staOrigins.caceres
  const host = new URL(origin).hostname
  await openStaSession(client, origin)
  const html = await fetchStaPageText(client, origin, 'DATOS_HABITANTE')
  const padron = parseStaPadron(html, host)
  if (!padron.registered)
    throw new Error(`${host}: the holder is not registered in the padrón`)
  const code = staPadronCertificateCodes[type]
  const button = parseStaPadronCertificateButtons(html).find(
    (candidate) => candidate.code === code,
  )
  if (button === undefined)
    throw new Error(`${host}: the padrón page offers no ${code} button`)
  return {
    html,
    origin,
    host,
    type,
    button: button.label,
    code,
    holder: padron.name,
    document: padron.document,
    address: padron.address,
    listsPeopleAtSameAddress: type === 'colectivo',
    cohabitantsOnRecord: padron.cohabitants.length,
    request: `POST ${origin}/sta/docs/GetDocumentServlet (DATOS_HABITANTE / BOTON / IMPRIMIR / ${code})`,
  }
}
