import type { HttpClient } from '../../http/types/HttpClient'
import { walkSamlChain } from '../../sepe/session/walkSamlChain'
import { registradoresHeaders } from './registradoresHeaders'
import { registradoresUrls } from './registradoresUrls'

/**
 * Present the certificate at the sede's F5 front (`login-certificado`) and
 * walk the SAML relay it ends on. The IdP only accepts the auto-post with a
 * Referer, which `walkSamlChain` sends; afterwards the IdP session answers
 * every other service provider of the sede.
 */
export const loginWithCertificate = async (
  client: HttpClient,
): Promise<void> => {
  const headers = registradoresHeaders
  await walkSamlChain(
    client,
    await client.request(registradoresUrls.certificateLogin, { headers }),
    headers,
  )
}
