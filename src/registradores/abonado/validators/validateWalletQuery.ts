import type { CliOptions } from '../../../cli/types/CliOptions'
import type { WalletQuery } from '../types/WalletQuery'

/** Check `registradores cargar-cartera` options before any request. */
export const validateWalletQuery = (
  options: CliOptions,
  confirmed: boolean,
): WalletQuery => {
  const importe = Number(options['importe'])
  if (!Number.isInteger(importe) || importe < 1)
    throw new Error('--importe must be a whole number of euros')
  const cartera = options['cartera']?.trim() || undefined
  if (confirmed && cartera === undefined)
    throw new Error(
      '--cartera (the wallet UUID shown in the Cartera Virtual) is required with --confirmar si',
    )
  return { importe, cartera }
}
