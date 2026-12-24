import type { HttpClient } from '../../http/types/HttpClient'
import { guardAct } from '../../write/guardAct'
import { postAppearance } from './fetchers/postAppearance'
import { parseAppearanceConfirmation } from './parsers/parseAppearanceConfirmation'
import type { AppearanceConfirmation } from './types/AppearanceConfirmation'
import type { SignatureIdentity } from './types/SignatureIdentity'

/**
 * Sign the comparecencia and read what the portal confirmed. A page with
 * neither the date of notification nor the CSV of the acuse proves nothing.
 */
export const confirmAppearance = async (
  client: HttpClient,
  ncc: string,
  identity: SignatureIdentity,
): Promise<AppearanceConfirmation> =>
  guardAct(
    `AEAT: notification ${ncc} may or may not be notified, and its deadlines running; check that it is still in the pending list (\`aeat comparecer\`) before trying again`,
    async () => {
      const confirmation = parseAppearanceConfirmation(
        await postAppearance(client, ncc, identity),
      )
      if (!confirmation.csv && !confirmation.fechaNotificacion)
        throw new Error(
          'the answer has neither a date of notification nor the CSV of the acuse',
        )
      return confirmation
    },
  )
