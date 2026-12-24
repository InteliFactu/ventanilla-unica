import type { HttpClient } from '../../../http/types/HttpClient'
import type { HttpResponse } from '../../../http/types/HttpResponse'
import { walkSamlChain } from '../../../sepe/session/walkSamlChain'
import { registradoresHeaders } from '../../session/registradoresHeaders'
import { registradoresUrls } from '../../session/registradoresUrls'
import type { WalletAmountAnswer } from '../types/WalletAmountAnswer'
import type { WalletMinimum } from '../types/WalletMinimum'

/**
 * `client/service/amount`: the minimum load of the holder's wallet. The
 * Cartera Virtual is its own SAML service provider, so the call walks the
 * relay once; a holder without an active wallet gets `E0013`, and only that
 * answer means so.
 */
export const fetchWalletMinimum = async (
  client: HttpClient,
  document: string,
): Promise<WalletMinimum> => {
  const headers = { ...registradoresHeaders, Accept: 'application/json' }
  const url = `${registradoresUrls.walletApi}api/v1/cartera-virtual/client/service/amount?document=${encodeURIComponent(document)}`
  const ask = async (): Promise<HttpResponse> =>
    walkSamlChain(client, await client.request(url, { headers }), headers)
  // shortcut: the first call only opens the service provider's session and ends on the app, so ask again once.
  let response = await ask()
  if (!response.text.trimStart().startsWith('{')) response = await ask()
  let answer: WalletAmountAnswer
  try {
    answer = JSON.parse(response.text) as typeof answer
  } catch {
    throw new Error(
      `registradores: the wallet service did not answer JSON (HTTP ${String(response.status)} at ${response.url.split('?')[0] ?? ''})`,
    )
  }
  const minimum = Number(answer.amountMinimum ?? Number.NaN)
  if (response.status === 200 && Number.isFinite(minimum))
    return { active: true, minimumEur: minimum, sedeAnswer: 'active wallet' }
  const sedeAnswer =
    typeof answer.message === 'string'
      ? answer.message
      : `HTTP ${String(response.status)}`
  if (!/\bE0013\b/.test(response.text))
    throw new Error(
      `registradores: the wallet service did not say whether there is a wallet (${sedeAnswer})`,
    )
  return { active: false, sedeAnswer }
}
