import { selectIdpChooserForm } from '../../dehu/session/selectors/selectIdpChooserForm'
import { parseFirstForm } from '../../html/parsers/parseFirstForm'
import { postForm } from '../../http/postForm'
import type { HttpClient } from '../../http/types/HttpClient'
import type { HttpResponse } from '../../http/types/HttpResponse'
import { walkSamlChain } from '../../sepe/session/walkSamlChain'
import { justiciaUrls } from '../session/justiciaUrls'
import { antecedentesStartUrl } from './antecedentesStartUrl'

/**
 * Open the antecedentes penales request under the certificate holder. Unlike
 * the Carpeta Justicia, the sede's entry answers 200 with the Cl@ve SAML form
 * straight away; the chooser is answered with the certificate IdP and the
 * relay ends on step 1 of the request.
 */
export const loginAntecedentesWithCertificate = async (
  client: HttpClient,
): Promise<HttpResponse> => {
  const entry = await client.request(antecedentesStartUrl)
  const request = parseFirstForm(entry.text, entry.url)
  if (!request)
    throw new Error(`Justicia: no SAML request form at ${entry.url}`)
  const chooserPage = await postForm(
    client,
    request,
    {},
    { referer: entry.url },
  )
  const chooser = selectIdpChooserForm(chooserPage.text, chooserPage.url)
  if (!chooser)
    throw new Error(`Justicia: no Cl@ve IdP chooser at ${chooserPage.url}`)
  const relay = await postForm(
    client,
    chooser,
    { SelectedIdP: justiciaUrls.certificateIdp },
    { referer: chooserPage.url, headers: { Origin: justiciaUrls.claveOrigin } },
  )
  return walkSamlChain(client, relay)
}
