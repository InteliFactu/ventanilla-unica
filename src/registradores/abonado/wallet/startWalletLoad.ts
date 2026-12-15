import type { HttpClient } from '../../../http/types/HttpClient'
import { registradoresHeaders } from '../../session/registradoresHeaders'
import { registradoresUrls } from '../../session/registradoresUrls'
import type { GatewayAnswer } from '../types/GatewayAnswer'

/**
 * `paymentgateway/.../directpay`: opens the card gateway session for one
 * load and answers the hosted page (`urlCompra`) where the card is entered.
 * The amount is in cents. Nothing is charged until the card page is completed.
 */
export const startWalletLoad = async (
  client: HttpClient,
  wallet: string,
  euros: number,
): Promise<string> => {
  const response = await client.request(
    `${registradoresUrls.walletApi}api/v1/paymentgateway/cartera-virtual/${encodeURIComponent(wallet)}/directpay`,
    {
      method: 'POST',
      body: JSON.stringify({
        importe: String(euros * 100),
        tipoTransaccion: 'COMPRA',
        storeResultPage: `https://sede.registradores.org/sede/sede-cartera-virtual-web/cv-home/load/cv-redirect-page/LOAD`,
      }),
      headers: {
        ...registradoresHeaders,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    },
  )
  const url = (JSON.parse(response.text) as GatewayAnswer).urlCompra
  if (response.status !== 200 || typeof url !== 'string' || url === '')
    throw new Error(
      `registradores: the payment gateway gave no checkout URL (HTTP ${String(response.status)})`,
    )
  return url
}
