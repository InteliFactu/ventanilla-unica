import type { HttpClient } from '../../http/types/HttpClient'
import { asRecord } from '../api/asRecord'
import { fetchDehuContact } from '../contact/fetchers/fetchDehuContact'
import { confirmContactUpdate } from '../contactEmailRemoval/confirmContactUpdate'
import { fetchContactLegalTextId } from '../contactEmailRemoval/fetchers/fetchContactLegalTextId'
import { putDehuContact } from '../contactEmailRemoval/fetchers/putDehuContact'
import { remainingContactEmails } from '../contactEmailRemoval/mappers/remainingContactEmails'
import { listsEmail } from '../contactEmailRemoval/validators/listsEmail'
import { loginWithCertificate } from '../session/loginWithCertificate'
import { readJwtUsername } from '../session/readJwtUsername'
import { contactWithEmail } from './mappers/contactWithEmail'
import { lostContactChannels } from './mappers/lostContactChannels'
import { plannedContactEmails } from './mappers/plannedContactEmails'
import type { DehuEmailAddition } from './types/DehuEmailAddition'
import { assertAddableEmail } from './validators/assertAddableEmail'

/**
 * `dehu agregar-email`: add one email to the addresses DEHU mails its notices
 * of new notifications to. Without `confirmed` it only reads and shows the
 * resulting list; confirmed, it sends the front's PUT, completes the Cl@ve
 * re-authentication that applies it, reads the contact again and names any
 * earlier notice channel that is no longer there. DEHU then
 * mails the address a code, which `dehu verificar-email` sends back.
 */
export const addDehuContactEmail = async (
  client: HttpClient,
  email: string,
  confirmed: boolean,
): Promise<DehuEmailAddition> => {
  const authData = await loginWithCertificate(client)
  const nif = readJwtUsername(authData)
  const current = await fetchDehuContact(client, authData, nif)
  assertAddableEmail(current, email)
  if (!confirmed)
    return {
      nif,
      added: email,
      emails: plannedContactEmails(current, email),
      applied: false,
      verified: false,
      lost: [],
    }
  const form = await putDehuContact(
    client,
    authData,
    nif,
    contactWithEmail(
      current,
      email,
      await fetchContactLegalTextId(client, authData),
    ),
  )
  await confirmContactUpdate(client, form)
  const reread = await fetchDehuContact(
    client,
    await loginWithCertificate(client),
    nif,
  )
  const lost = lostContactChannels(current, reread)
  return {
    nif,
    added: email,
    emails: remainingContactEmails(asRecord(reread) ?? {}),
    applied: true,
    verified: listsEmail(reread, email) && lost.length === 0,
    lost,
  }
}
