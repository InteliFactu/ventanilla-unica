import { registradoresUrls } from '../../session/registradoresUrls'
import type { WalletMinimum } from '../types/WalletMinimum'
import type { WalletQuery } from '../types/WalletQuery'

/** The plan lines of a wallet load: the wallet's state, the gateway request and where the money goes. */
export const mapWalletPlan = (
  nif: string,
  wallet: WalletMinimum,
  query: WalletQuery,
): string[] => [
  `wallet of ${nif}: ${wallet.active ? `active, minimum load ${String(wallet.minimumEur)} EUR` : `no active wallet (${wallet.sedeAnswer})`}`,
  `POST ${registradoresUrls.walletApi}api/v1/paymentgateway/cartera-virtual/<--cartera>/directpay {"importe":"${String(query.importe * 100)}","tipoTransaccion":"COMPRA"} (amount in cents)`,
  "the answer carries urlCompra, the sede's hosted card gateway; the money moves only when a card or PayPal is completed on that page, by the holder",
  'the terms (11.7) name only cards (Visa, MasterCard, American Express) and PayPal for the wallet, no bank transfer or direct debit; card details are never entered by this tool',
]
