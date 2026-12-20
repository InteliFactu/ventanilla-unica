import type { HttpClient } from '../../../http/types/HttpClient'
import { deferralRequestUrl } from '../deferralRequestUrl'

/**
 * THE ACT: what "Firmar Enviar" submits. `MiniGeneraFirma.js` signs nothing
 * locally for firma básica: it fills FIRNIF, FIRNOMBRE and FIR=FirmaBasica and
 * submits the form; the certificate-authenticated session is the signature.
 * From this answer on the request is registered.
 */
export const postDeferralRequest = async (
  client: HttpClient,
  fields: Readonly<Record<string, string>>,
): Promise<string> => {
  const response = await client.request(deferralRequestUrl, {
    method: 'POST',
    referer: deferralRequestUrl,
    form: fields,
  })
  if (response.status !== 200)
    throw new Error(
      `AEAT: the deferral request answered HTTP ${String(response.status)}`,
    )
  return response.text
}
