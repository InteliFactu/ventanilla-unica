import type { AeatDeferralForm } from '../types/AeatDeferralForm'
import type { AeatDeferralRequest } from '../types/AeatDeferralRequest'

/** What the signed submission would ask for, in the holder's words. */
export const aeatDeferralPlan = (
  form: AeatDeferralForm,
  request: AeatDeferralRequest,
): string[] => [
  `request a deferral of ${request.deuda} for ${request.importe} EUR as ${form.signerNif} ${form.signerName}`,
  `${String(request.plazos)} monthly instalments from ${request.primerPlazo}, guarantee exemption (Orden HFP/311/2023)`,
  `direct debit to the account the AEAT holds, ending ${form.ownIban.slice(-4)}`,
  'signed with firma básica: from the answer on the request is registered',
]
