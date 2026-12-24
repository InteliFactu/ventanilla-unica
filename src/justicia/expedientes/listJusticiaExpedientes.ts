import type { HttpClient } from '../../http/types/HttpClient'
import { justiciaUrls } from '../session/justiciaUrls'
import { loginWithCertificate } from '../session/loginWithCertificate'
import { parseExpedienteCards } from './parsers/parseExpedienteCards'
import type { JusticiaExpedientesResult } from './types/JusticiaExpedientesResult'

/** The holder's judicial expedientes as the Carpeta Justicia lists them ("Mis expedientes"). Read-only. */
export const listJusticiaExpedientes = async (
  client: HttpClient,
): Promise<JusticiaExpedientesResult> => {
  // The portlet that lists them; the links of its cards carry the same name.
  const listModule = 'carjusmisprocedimientosmodule'
  await loginWithCertificate(client)
  const page = await client.request(justiciaUrls.expedientes)
  if (page.status !== 200)
    throw new Error(
      `Justicia: the expedientes page answered ${String(page.status)}`,
    )
  const expedientes = parseExpedienteCards(page.text)
  if (expedientes.length === 0 && !page.text.includes(listModule))
    throw new Error(
      'Justicia: unexpected page instead of the expedientes list; this does not mean there are none',
    )
  return {
    expedientes,
    notes: [
      ...(expedientes.length === 0
        ? [
            'the list page shows no expediente this command can read, and the wording of an empty list has not been captured: confirm it at carpeta.justicia.es',
          ]
        : []),
      'index is the position the Carpeta gives each expediente; the detail and documents commands take it',
    ],
  }
}
