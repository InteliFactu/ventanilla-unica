import type { AeatDeferralRequest } from '../types/AeatDeferralRequest'
import { validateDeferralDebt } from './validateDeferralDebt'
import { validateDeferralInstalments } from './validateDeferralInstalments'

/** Check the options before any request. One debt per request keeps the 50 EUR floor per debt checkable. */
export const validateAeatDeferralRequest = (
  options: Readonly<Record<string, string | undefined>>,
): AeatDeferralRequest => {
  const nif = options['nif']?.trim().toUpperCase()
  if (!nif) throw new Error('--nif is required')
  const { deuda, importe } = validateDeferralDebt(
    options['deuda'],
    options['importe'],
  )
  const { plazos, primerPlazo } = validateDeferralInstalments(
    importe,
    options['plazos'],
    options['primer-plazo'],
  )
  return { nif, deuda, importe, plazos, primerPlazo }
}
