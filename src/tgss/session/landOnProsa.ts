import type { HttpClient } from '../../http/types/HttpClient'
import type { HttpResponse } from '../../http/types/HttpResponse'
import { tgssUrls } from './tgssUrls'
import { walkSamlChain } from './walkSamlChain'

/**
 * Enter one Prosa service and walk its login relay. The identity provider
 * answers some first SAML posts with HTTP 400 at random (2 of 24 on
 * 2026-12-30, before any report is asked for), and entering again clears it.
 */
export const landOnProsa = async (
  client: HttpClient,
  app: string,
): Promise<HttpResponse> => {
  const maxAttempts = 3
  const enter = async (): Promise<HttpResponse> =>
    walkSamlChain(client, await client.request(tgssUrls.loginEntry(app)))
  let landed = await enter()
  for (let attempt = 1; attempt < maxAttempts; attempt += 1) {
    const refused =
      landed.status === 400 &&
      landed.url.startsWith('https://idp.seg-social.es/PGIS/Login')
    if (!refused) return landed
    landed = await enter()
  }
  return landed
}
