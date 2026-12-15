import type { WalletTerms } from '../types/WalletTerms'
import { readTermsSentence } from './readTermsSentence'

/**
 * Section 11.7 of the terms ("Pago de los Servicios en el Área Privada"), as
 * `pdftotext` renders it: the minimum load, how the wallet is loaded, when an
 * unconfirmed request is cancelled and how the balance is refunded.
 */
export const readWalletTerms = (text: string): WalletTerms => {
  const minimum = /cantidad\s+mínima,\s*(\d+)\s*€/.exec(text)?.[1]
  return {
    minimumEur: minimum === undefined ? undefined : Number(minimum),
    loadMethods: readTermsSentence(
      text,
      /Los ingresos en la Cartera virtual podrán realizarse[^.]*\./,
    ),
    cancellation: readTermsSentence(
      text,
      /Si la creación de la Cartera virtual no es confirmada[^.]*\./,
    ),
    refund: readTermsSentence(
      text,
      /El usuario podrá solicitar en todo momento el reembolso[^.]*\.[^.]*\./,
    ),
  }
}
