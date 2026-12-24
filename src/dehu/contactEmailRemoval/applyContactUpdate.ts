import type { HtmlForm } from '../../html/types/HtmlForm'
import type { HttpClient } from '../../http/types/HttpClient'
import { guardAct } from '../../write/guardAct'
import { fetchDehuContact } from '../contact/fetchers/fetchDehuContact'
import { loginWithCertificate } from '../session/loginWithCertificate'
import { confirmContactUpdate } from './confirmContactUpdate'

/**
 * Complete the Cl@ve relay that applies a contact update, and read the contact
 * again. DEHU applies the update during the relay, so a failure from here on
 * does not prove that nothing changed.
 */
export const applyContactUpdate = async (
  client: HttpClient,
  nif: string,
  form: HtmlForm,
): Promise<unknown> =>
  guardAct(
    'DEHU: the contact change was sent and may or may not be applied; check dehu contacto before trying again',
    async () => {
      await confirmContactUpdate(client, form)
      return fetchDehuContact(client, await loginWithCertificate(client), nif)
    },
  )
