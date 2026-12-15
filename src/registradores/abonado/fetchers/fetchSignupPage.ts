import type { HttpClient } from '../../../http/types/HttpClient'
import { walkSamlChain } from '../../../sepe/session/walkSamlChain'
import { registradoresHeaders } from '../../session/registradoresHeaders'
import { registradoresUrls } from '../../session/registradoresUrls'
import { readSignupPage } from '../parsers/readSignupPage'
import type { SignupPage } from '../types/SignupPage'

/**
 * Open the abonado sign-up with the certificate session. The `site`
 * application asks the IdP, which answers from the F5 session, and lands on
 * `alta/alta-abonado/noidt`; a page without the form means the login was lost.
 */
export const fetchSignupPage = async (
  client: HttpClient,
): Promise<SignupPage> => {
  const headers = registradoresHeaders
  const page = await walkSamlChain(
    client,
    await client.request(registradoresUrls.abonadoEntry, { headers }),
    headers,
  )
  const signup = readSignupPage(page.text, page.url)
  if (signup === undefined)
    throw new Error(
      `registradores: the sign-up form is missing (landed on ${page.url.split('?')[0] ?? ''})`,
    )
  return signup
}
