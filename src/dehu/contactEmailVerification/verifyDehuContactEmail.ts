import type { HttpClient } from '../../http/types/HttpClient'
import { guardAct } from '../../write/guardAct'
import { fetchDehuContact } from '../contact/fetchers/fetchDehuContact'
import { isDehuEmailConfirmed } from '../contact/mappers/isDehuEmailConfirmed'
import { loginWithCertificate } from '../session/loginWithCertificate'
import { readJwtUsername } from '../session/readJwtUsername'
import { putEmailVerification } from './fetchers/putEmailVerification'
import { selectContactSlot } from './selectors/selectContactSlot'
import type { DehuEmailVerification } from './types/DehuEmailVerification'
import { isDehuEmailPending } from './validators/isDehuEmailPending'

/**
 * `dehu verificar-email`: send back the code DEHU mailed to a contact email
 * added with `dehu agregar-email`, which confirms it for the notices. It
 * refuses an address that is not listed, already confirmed or in any status
 * other than waiting for its code. Without
 * `confirmed` it only reads; confirmed, it sends the code and reads the
 * contact again.
 */
export const verifyDehuContactEmail = async (
  client: HttpClient,
  email: string,
  code: string,
  confirmed: boolean,
): Promise<DehuEmailVerification> => {
  const authData = await loginWithCertificate(client)
  const nif = readJwtUsername(authData)
  const slot = selectContactSlot(
    await fetchDehuContact(client, authData, nif),
    email,
  )
  if (!slot) throw new Error(`DEHU: ${email} is not among the contact emails`)
  if (isDehuEmailConfirmed(slot.status))
    throw new Error(`DEHU: ${email} is already confirmed`)
  if (!isDehuEmailPending(slot.status))
    throw new Error(
      `DEHU: ${email} is not waiting for a code (status ${String(slot.status)})`,
    )
  const result = { nif, email: slot.email }
  if (!confirmed) return { ...result, applied: false, verified: false }
  await putEmailVerification(client, authData, {
    nif,
    email: slot.email,
    code,
  })
  const fresh = selectContactSlot(
    await guardAct(
      'DEHU: the code was sent and accepted; check dehu contacto before trying again',
      async () => fetchDehuContact(client, authData, nif),
    ),
    email,
  )
  return {
    ...result,
    applied: true,
    verified: isDehuEmailConfirmed(fresh?.status),
  }
}
