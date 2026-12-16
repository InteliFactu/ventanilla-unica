import type { HttpClient } from '../../http/types/HttpClient'
import { fetchClaveContactForm } from './fetchers/fetchClaveContactForm'
import { fetchClaveEntry } from './fetchers/fetchClaveEntry'
import { fetchSupportNumberPage } from './fetchers/fetchSupportNumberPage'
import { parseClaveContactForm } from './parsers/parseClaveContactForm'
import type { ClaveContact } from './types/ClaveContact'
import { isClaveContactForm } from './validators/isClaveContactForm'
import { isSupportNumber } from './validators/isSupportNumber'
import { isSupportNumberPage } from './validators/isSupportNumberPage'

/**
 * `aeat clave-contacto`: the mobile and e-mail registered in Cl@ve, read from
 * the AEAT modification form after the DNI support number check. Read-only:
 * the form is opened, never sent. Refuses a form that does not name `nif`.
 */
export const readClaveContact = async (
  client: HttpClient,
  nif: string,
  supportNumber: string,
): Promise<ClaveContact> => {
  if (!isSupportNumber(supportNumber))
    throw new Error('--soporte must be the nine-character DNI support number')
  await fetchClaveEntry(client)
  const gate = await fetchSupportNumberPage(client)
  // The support number identifies the DNI: it goes only to the page that asks for it.
  const page = isSupportNumberPage(gate)
    ? await fetchClaveContactForm(client, supportNumber.toUpperCase())
    : gate
  if (isSupportNumberPage(page))
    throw new Error(
      'AEAT: the Cl@ve form did not open; the support number was refused or the holder has no Cl@ve registration',
    )
  if (!isClaveContactForm(page))
    throw new Error(
      'AEAT: neither the support number check nor the Cl@ve form was recognised; the page may have changed',
    )
  const contact = parseClaveContactForm(page)
  if (contact.nif.toUpperCase() !== nif.toUpperCase())
    throw new Error(`AEAT: the Cl@ve form does not belong to --nif ${nif}`)
  return contact
}
