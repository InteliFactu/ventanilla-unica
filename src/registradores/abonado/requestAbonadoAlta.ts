import type { HttpClient } from '../../http/types/HttpClient'
import { mapAbonadoBase } from './mappers/mapAbonadoBase'
import { prepareAbonado } from './prepareAbonado'
import { saveAbonadoTerms } from './saveAbonadoTerms'
import { submitSignup } from './submitSignup'
import type { AbonadoQuery } from './types/AbonadoQuery'
import type { AbonadoResult } from './types/AbonadoResult'
import { validateAbonadoPassword } from './validators/validateAbonadoPassword'

/**
 * Sign the certificate's company up as a usuario abonado of the sede. The
 * plan reads the form, the terms and the wallet conditions and returns the
 * exact fields it would post; confirmed, it posts the sign-up form only. The
 * Cartera virtual is loaded by a separate payment (`cargar-cartera`), never here.
 */
export const requestAbonadoAlta = async (
  client: HttpClient,
  query: AbonadoQuery,
  confirmed: boolean,
): Promise<AbonadoResult> => {
  if (confirmed)
    validateAbonadoPassword(process.env['VENTANILLA_UNICA_ABONADO_PASSWORD'])
  const prepared = await prepareAbonado(client, query)
  const day = new Date().toLocaleDateString('sv-SE', {
    timeZone: 'Europe/Madrid',
  })
  const terms = await saveAbonadoTerms(
    client,
    query.outDir,
    `registradores-abonado-${prepared.holder.nifSociedad}-${day}`,
  )
  const base = mapAbonadoBase(prepared, terms)
  if (!confirmed || query.captcha === undefined)
    return {
      ...base,
      executed: false,
      notes: [
        'Nothing submitted: the plan only read the sign-up page, the sede data and the terms.',
        'With --confirmar si, --captcha <reCAPTCHA response> and VENTANILLA_UNICA_ABONADO_PASSWORD it posts the sign-up form; the wallet load (150 EUR minimum) is a separate payment.',
        ...terms.failed,
      ],
    }
  const receipt = await submitSignup(client, prepared, query.captcha)
  return {
    ...base,
    executed: true,
    receipt,
    notes: [
      'Sign-up form posted; the sede answers in the receipt. Nothing was paid: the wallet must be activated and loaded separately.',
      ...terms.failed,
    ],
  }
}
