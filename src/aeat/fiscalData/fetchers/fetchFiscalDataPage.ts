import type { HttpClient } from '../../../http/types/HttpClient'
import type { HttpResponse } from '../../../http/types/HttpResponse'
import { aeatBaseUrl } from '../../session/aeatBaseUrl'

/**
 * GET the corporate-tax fiscal data page of one ejercicio. The page always
 * shows the holder of the session, so an answer that does not carry the
 * requested NIF is refused: it would be the data of somebody else.
 */
export const fetchFiscalDataPage = async (
  client: HttpClient,
  nif: string,
  ejercicio: string,
): Promise<HttpResponse> => {
  if (!/^20\d{2}$/.test(ejercicio))
    throw new Error(`--ejercicio must be a year such as 2025, got ${ejercicio}`)
  const response = await client.request(
    `${aeatBaseUrl}/wlpl/IIIC-DFIS/VisuSocDF${ejercicio.slice(2)}Net`,
  )
  if (response.status !== 200 || !/\sid=['"]TablaNif['"]/i.test(response.text))
    throw new Error(
      `AEAT: no fiscal data page for ${ejercicio} (HTTP ${String(response.status)}); this does not mean that nobody declared anything`,
    )
  if (!response.text.includes(nif))
    throw new Error(`AEAT: the fiscal data page is not the one of ${nif}`)
  return response
}
