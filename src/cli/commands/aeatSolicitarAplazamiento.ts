import { requestAeatDeferral } from '../../aeat/deferralRequest/requestAeatDeferral'
import { validateAeatDeferralRequest } from '../../aeat/deferralRequest/validators/validateAeatDeferralRequest'
import { isConfirmed } from '../../write/isConfirmed'
import type { Command } from '../types/Command'

export const aeatSolicitarAplazamiento: Command = {
  portal: 'aeat',
  action: 'solicitar-aplazamiento',
  description:
    'Request a deferral of ONE AEAT debt by its clave de liquidación (--deuda, --importe) in --plazos monthly instalments from --primer-plazo (dd-mm-aaaa, a 5th or a 20th), with the guarantee exemption and direct debit to the account the AEAT holds. Without --confirmar si it opens the form and shows the request, registering nothing; confirmed, it signs it with firma básica and keeps the answer with --out',
  options: ['nif', 'deuda', 'importe', 'plazos', 'primer-plazo'],
  effect: 'write',
  nifFromCertificate: true,
  required: ['deuda', 'importe', 'plazos', 'primer-plazo'],
  run: async (client, options): Promise<unknown> =>
    requestAeatDeferral(
      client,
      validateAeatDeferralRequest(options),
      isConfirmed(options),
      options['out'],
    ),
}
