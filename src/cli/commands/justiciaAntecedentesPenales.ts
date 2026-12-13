import { planJusticiaAntecedentes } from '../../justicia/antecedentes/planJusticiaAntecedentes'
import { isConfirmed } from '../../write/isConfirmed'
import type { Command } from '../types/Command'

/** `ventanilla-unica justicia antecedentes-penales`: plan the "Certificado de Antecedentes Penales" request. */
export const justiciaAntecedentesPenales: Command = {
  portal: 'justicia',
  action: 'antecedentes-penales',
  description:
    'Plan the "Certificado de Antecedentes Penales" request at sede.mjusticia.gob.es: logs in through Cl@ve with the certificate, reads step 1 and prints the holder, the tasa and what completing it needs. The request carries a tasa (card payment or prior NRC), so --confirmar si refuses: this tool does not pay',
  options: [],
  effect: 'write',
  run: async (client, options): Promise<unknown> =>
    planJusticiaAntecedentes(client, isConfirmed(options)),
}
