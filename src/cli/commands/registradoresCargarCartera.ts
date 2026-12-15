import { validateWalletQuery } from '../../registradores/abonado/validators/validateWalletQuery'
import { requestWalletLoad } from '../../registradores/abonado/wallet/requestWalletLoad'
import { isConfirmed } from '../../write/isConfirmed'
import type { Command } from '../types/Command'

export const registradoresCargarCartera: Command = {
  portal: 'registradores',
  action: 'cargar-cartera',
  description:
    "Load the company's Cartera virtual at sede.registradores.org. Without --confirmar si it reads the wallet's minimum and prints the gateway request and where the money goes; with --confirmar si and --cartera it opens the sede's hosted card gateway session and prints its checkout URL. It never enters card details and never pays",
  options: ['importe', 'cartera'],
  effect: 'write',
  required: ['importe'],
  run: async (client, options): Promise<unknown> => {
    const confirmed = isConfirmed(options)
    return requestWalletLoad(
      client,
      validateWalletQuery(options, confirmed),
      confirmed,
    )
  },
}
