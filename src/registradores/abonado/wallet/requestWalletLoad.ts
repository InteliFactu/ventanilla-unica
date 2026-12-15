import type { HttpClient } from '../../../http/types/HttpClient'
import { loginWithCertificate } from '../../session/loginWithCertificate'
import { fetchAbonadoHolder } from '../fetchers/fetchAbonadoHolder'
import { mapWalletPlan } from '../mappers/mapWalletPlan'
import type { WalletQuery } from '../types/WalletQuery'
import type { WalletResult } from '../types/WalletResult'
import { fetchWalletMinimum } from './fetchWalletMinimum'
import { startWalletLoad } from './startWalletLoad'

/**
 * Plan or start loading the Cartera virtual. The sede takes the load only
 * through a hosted card gateway: the plan says so and where the money goes;
 * confirmed, it opens the gateway session and prints its checkout URL. Card
 * details are never entered or handled here, and nothing is charged.
 */
export const requestWalletLoad = async (
  client: HttpClient,
  query: WalletQuery,
  confirmed: boolean,
): Promise<WalletResult> => {
  await loginWithCertificate(client)
  const holder = await fetchAbonadoHolder(client)
  const wallet = await fetchWalletMinimum(client, holder.nifSociedad)
  const base = {
    action: 'registradores cargar-cartera',
    holder: { nif: holder.nifSociedad },
    wallet,
    plan: mapWalletPlan(holder.nifSociedad, wallet, query),
  }
  if (!wallet.active)
    return {
      ...base,
      executed: false,
      notes: [
        'The wallet is created during the abonado sign-up (activated through an e-mail link and an SMS code); there is nothing to load yet.',
      ],
    }
  if (wallet.minimumEur !== undefined && query.importe < wallet.minimumEur)
    throw new Error(
      `--importe is below the wallet minimum of ${String(wallet.minimumEur)} EUR`,
    )
  if (!confirmed || query.cartera === undefined)
    return {
      ...base,
      executed: false,
      notes: [
        'Nothing started. With --confirmar si and --cartera <uuid> it opens the gateway session and prints the checkout URL; paying stays with the holder.',
      ],
    }
  const checkoutUrl = await startWalletLoad(
    client,
    query.cartera,
    query.importe,
  )
  return {
    ...base,
    executed: true,
    receipt: { checkoutUrl },
    notes: [
      'Gateway session opened; nothing is charged until the card is entered on the checkout page.',
    ],
  }
}
