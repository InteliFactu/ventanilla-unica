import type { AeatDeferralRequest } from '../types/AeatDeferralRequest'

/**
 * The automated resolution (AEAT Instruction 2/2023, QUINTA 3) grants monthly
 * instalments of at least 50 EUR each, excluding interest, and at most 24; the
 * form wants the first one on a 5th or a 20th.
 */
export const validateDeferralInstalments = (
  importe: string,
  plazosOption: string | undefined,
  primerPlazoOption: string | undefined,
): Pick<AeatDeferralRequest, 'plazos' | 'primerPlazo'> => {
  const plazosText = plazosOption ?? ''
  const primerPlazo = primerPlazoOption?.trim() ?? ''
  if (!/^\d+$/.test(plazosText))
    throw new Error('--plazos must be a whole number')
  const plazos = Number(plazosText)
  const minimumInstalment = 50
  const maximumInstalments = 24
  if (plazos < 1 || plazos > maximumInstalments)
    throw new Error('--plazos must be between 1 and 24')
  if (Number(importe.replace(',', '.')) / plazos < minimumInstalment)
    throw new Error('each instalment must be at least 50 EUR: lower --plazos')
  if (!/^(?:05|20)-(?:0[1-9]|1[0-2])-20\d{2}$/.test(primerPlazo))
    throw new Error('--primer-plazo must be dd-mm-aaaa on a 5th or a 20th')
  return { plazos, primerPlazo }
}
