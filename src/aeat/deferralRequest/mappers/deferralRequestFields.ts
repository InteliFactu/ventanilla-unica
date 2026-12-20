import type { AeatDeferralForm } from '../types/AeatDeferralForm'
import type { AeatDeferralRequest } from '../types/AeatDeferralRequest'
import { foldToAscii } from './foldToAscii'

/**
 * The fields "Firmar Enviar" submits for one debt, as the browser would:
 * guarantee "Exención" (`EX`), a Spanish collaborating bank (`ES`), the own
 * account ticked (`P_DOMICILIA`) and split as `returnDatosDomi()` splits it,
 * monthly instalments, and firma básica. `P-PAISIBAN` is disabled in the page,
 * so the browser never sends it; unchecked boxes are left out.
 */
export const deferralRequestFields = (
  form: AeatDeferralForm,
  request: AeatDeferralRequest,
): Record<string, string> => {
  const iban = form.ownIban
  const debts: Record<string, string> = {}
  for (const index of [0, 1, 2, 3, 4]) {
    debts[`DEUDA-${String(index)}`] = index === 0 ? request.deuda : ''
    debts[`IMPORTE-${String(index)}`] = index === 0 ? request.importe : ''
  }
  return {
    ...form.hidden,
    ...debts,
    valorRbotonCapturaGara: 'EX',
    valorRbotonCapturaSepa: 'ES',
    P_DOMICILIA: 'on',
    'P-CODIBAN': iban.slice(2, 4),
    'P-CODENTI': iban.slice(4, 8),
    'P-CODSUC': iban.slice(8, 12),
    'P-CTADC': iban.slice(12, 14),
    'P-CODCCC': iban.slice(14, 24),
    'P-IBANSEPA': '',
    'P-NUMPZOS': String(request.plazos),
    'P-FCHPRIMER': request.primerPlazo,
    motivo: foldToAscii(form.motivo),
    FIRNIF: form.signerNif,
    FIRNOMBRE: foldToAscii(form.signerName),
    FIR: 'FirmaBasica',
  }
}
