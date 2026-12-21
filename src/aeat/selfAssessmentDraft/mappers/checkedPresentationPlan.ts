import { deferralPaymentLabel } from '../constants/deferralPaymentLabel'
import type { DraftFileHolder } from '../types/DraftFileHolder'
import type { PresentationCheck } from '../types/PresentationCheck'
import { validateDeferralDeclaration } from '../validators/validateDeferralDeclaration'
import { validatePresentationCheck } from '../validators/validatePresentationCheck'
import { presentationPlan } from './presentationPlan'

/** Check the signature dialog against the file and the chosen forma de pago, then give the plan the holder confirms. */
export const checkedPresentationPlan = (
  check: PresentationCheck,
  holder: DraftFileHolder,
  deferral: boolean,
): string[] => {
  validatePresentationCheck(check, holder)
  if (!deferral) return presentationPlan(check)
  validateDeferralDeclaration(check.signedText)
  return presentationPlan({ ...check, formaDePago: deferralPaymentLabel })
}
