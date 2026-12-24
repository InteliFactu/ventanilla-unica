import { encodeLatin1Form } from '../../../http/encodeLatin1Form'
import type { HttpClient } from '../../../http/types/HttpClient'
import { aeatBaseUrl } from '../../session/aeatBaseUrl'
import type { SignatureIdentity } from '../types/SignatureIdentity'

/**
 * THE ACT: POST DetalleSede with `accion=firma`. "Firma básica" signs nothing
 * locally; the certificate-authenticated session is the signature. From this
 * answer on the holder is notified and the legal deadlines run. The body is
 * Latin-1 percent-encoded, as the browser submits this ISO-8859-15 page.
 */
export const postAppearance = async (
  client: HttpClient,
  ncc: string,
  identity: SignatureIdentity,
): Promise<string> => {
  const url = `${aeatBaseUrl}/wlpl/GNNO-JDIT/DetalleSede?ncc=${encodeURIComponent(ncc)}`
  const response = await client.request(url, {
    method: 'POST',
    body: encodeLatin1Form({
      accion: 'firma',
      FIRNIF: identity.nif,
      FIRNOMBRE: identity.nombre,
      FIR: 'FirmaBasica',
    }),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    referer: url,
    defaultCharset: 'iso-8859-15',
  })
  if (response.status !== 200)
    throw new Error(
      `AEAT: comparecencia on ${ncc} answered HTTP ${String(response.status)}`,
    )
  return response.text
}
