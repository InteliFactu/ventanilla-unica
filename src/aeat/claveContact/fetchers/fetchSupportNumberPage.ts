import type { HttpClient } from '../../../http/types/HttpClient'
import { claveModificationUrl } from '../claveModificationUrl'

/**
 * POST the empty loader form the entry page submits on load. The AEAT then
 * redirects to RecogidaDatoContrasteh, which asks for the DNI support number
 * before it shows any Cl@ve data.
 */
export const fetchSupportNumberPage = async (
  client: HttpClient,
): Promise<string> => {
  const response = await client.request(claveModificationUrl, {
    method: 'POST',
    form: {},
    referer: claveModificationUrl,
  })
  if (response.status !== 200)
    throw new Error(
      `AEAT: the Cl@ve loader answered HTTP ${String(response.status)}`,
    )
  return response.text
}
