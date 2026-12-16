import type { HttpClient } from '../../../http/types/HttpClient'
import { claveContrastUrl } from '../claveContrastUrl'

/**
 * POST the DNI support number to RecogidaDatoContrasteh. Accepted, it
 * redirects to Pi24a01h, the "Modificación en Cl@ve" form with the current
 * phone and e-mail prefilled; nothing is changed until that form is sent.
 */
export const fetchClaveContactForm = async (
  client: HttpClient,
  supportNumber: string,
): Promise<string> => {
  const response = await client.request(claveContrastUrl, {
    method: 'POST',
    form: {
      NUMSOPORTE: supportNumber,
      botonPulsado: 'X',
      botonContinuarRecDatCon: 'Continuar',
    },
    referer: claveContrastUrl,
  })
  if (response.status !== 200)
    throw new Error(
      `AEAT: the Cl@ve support number check answered HTTP ${String(response.status)}`,
    )
  return response.text
}
