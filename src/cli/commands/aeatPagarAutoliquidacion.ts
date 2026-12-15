import { paySelfAssessment } from '../../aeat/selfAssessmentDebit/paySelfAssessment'
import type { Command } from '../types/Command'

export const aeatPagarAutoliquidacion: Command = {
  portal: 'aeat',
  action: 'pagar-autoliquidacion',
  effect: 'write',
  nifFromCertificate: true,
  description:
    'Validate an own-account modelo 111 or 303 debit and check MisPagos. Only explicit confirmation irreversibly charges the account and returns the NRC.',
  options: ['modelo', 'ejercicio', 'periodo', 'importe', 'iban', 'nif'],
  required: ['modelo', 'ejercicio', 'periodo', 'importe', 'iban'],
  run: paySelfAssessment,
}
