import type { HttpClient } from '../../../http/types/HttpClient'
import { registradoresHeaders } from '../../session/registradoresHeaders'
import { registradoresUrls } from '../../session/registradoresUrls'

/** The sede's terms and conditions, a PDF of the whole sede (the abonado section is 11). */
export const fetchTerms = async (client: HttpClient): Promise<Buffer> => {
  const response = await client.request(registradoresUrls.terms, {
    headers: registradoresHeaders,
  })
  if (
    response.status !== 200 ||
    !response.body.subarray(0, 4).equals(Buffer.from('%PDF'))
  )
    throw new Error(
      `registradores: the terms did not answer a PDF (HTTP ${String(response.status)})`,
    )
  return response.body
}
