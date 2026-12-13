import type { HttpClient } from '../../http/types/HttpClient'
import { loginAntecedentesWithCertificate } from './loginAntecedentesWithCertificate'
import { parseAntecedentesForm } from './parsers/parseAntecedentesForm'
import type { AntecedentesPenalesPlan } from './types/AntecedentesPenalesPlan'

/**
 * Plan the "Certificado de Antecedentes Penales" request: log in with the
 * certificate, read step 1 and say what completing it needs. The sede
 * charges a tasa (card payment through the AEAT gateway, or a prior NRC), so
 * the request is never sent: `--confirmar si` refuses before any network
 * call, because this tool does not pay.
 */
export const planJusticiaAntecedentes = async (
  client: HttpClient,
  confirmed: boolean,
): Promise<AntecedentesPenalesPlan> => {
  if (confirmed)
    throw new Error(
      'justicia antecedentes-penales: the sede charges a tasa on this request (paid by card through the AEAT gateway, or with a prior NRC), and this tool does not pay; request it in the sede',
    )
  const landed = await loginAntecedentesWithCertificate(client)
  const form = parseAntecedentesForm(landed.text)
  return {
    ...form,
    host: new URL(landed.url).hostname,
    confirmed: false,
    steps: ['1 Datos (guardarBorradorFormularioAP)', '2 Confirmar'],
    needs: [
      'phone with country code (+34...)',
      'e-mail (required for a non-Spanish phone prefix)',
      'tipo de pago (pagoOnline card, or pagoPrevio with an NRC)',
      'finalidad (and optionally the destination country)',
    ],
    notes: [
      `not free: the form carries a tasa of ${form.tasaEuros} EUR`,
      'plan only: step 1 was read and nothing was saved, paid or requested; --confirmar si refuses because the request involves payment',
    ],
  }
}
