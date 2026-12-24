import type { HttpClient } from '../../../http/types/HttpClient'
import { encodeLatin1Form } from '../../census/mappers/encodeLatin1Form'
import type { FormFieldPair } from '../../census/types/FormFieldPair'

/**
 * THE ACT: post the signing form back to the baja URL, as the "Firmar y
 * Enviar" button does once the firma básica fields are filled. The body is
 * Latin-1 percent-encoded, which is what the page's own form submits.
 */
export const postWithdrawal = async (
  client: HttpClient,
  bajaUrl: string,
  fields: readonly FormFieldPair[],
): Promise<string> => {
  const response = await client.request(bajaUrl, {
    method: 'POST',
    body: encodeLatin1Form(fields),
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=ISO-8859-1',
    },
    defaultCharset: 'iso-8859-1',
  })
  if (response.status !== 200)
    throw new Error(`AEAT: the baja answered HTTP ${String(response.status)}`)
  return response.text
}
