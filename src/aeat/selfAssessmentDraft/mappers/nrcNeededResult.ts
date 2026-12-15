import type { WriteResult } from '../../../write/types/WriteResult'
import type { SelfAssessmentReceipt } from '../types/SelfAssessmentReceipt'

/** A positive 303 without NRC files nothing: a dry run explains, a confirmation refuses. */
export const nrcNeededResult = (
  action: string,
  resultado: string,
  notes: string[],
  confirm: boolean,
): WriteResult<SelfAssessmentReceipt> => {
  if (confirm)
    throw new Error('A positive result needs --nrc of the prior payment')
  return {
    action,
    executed: false,
    plan: [`resultado ${resultado}, forma de pago A ingresar`],
    notes: [
      ...notes,
      'An NRC is needed: pay first with pagar-autoliquidacion, then pass --nrc',
    ],
  }
}
