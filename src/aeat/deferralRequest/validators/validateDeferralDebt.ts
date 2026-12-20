import type { AeatDeferralRequest } from '../types/AeatDeferralRequest'

/** The clave de liquidación (`A` and 16 digits) and the amount, normalised to the form's `1234,56`. */
export const validateDeferralDebt = (
  deudaOption: string | undefined,
  importeOption: string | undefined,
): Pick<AeatDeferralRequest, 'deuda' | 'importe'> => {
  const deuda = deudaOption?.trim().toUpperCase() ?? ''
  const importe = (importeOption ?? '').trim().replace('.', ',')
  if (!/^A\d{16}$/.test(deuda))
    throw new Error('--deuda must be a clave de liquidación: A and 16 digits')
  if (!/^\d+,\d{2}$/.test(importe))
    throw new Error(
      '--importe must be an amount with two decimals, e.g. 427,66',
    )
  return { deuda, importe }
}
