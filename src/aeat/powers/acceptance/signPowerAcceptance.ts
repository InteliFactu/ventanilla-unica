import type { HtmlForm } from '../../../html/types/HtmlForm'
import type { HttpClient } from '../../../http/types/HttpClient'
import { guardAct } from '../../../write/guardAct'
import { fetchReceivedPowerState } from './fetchers/fetchReceivedPowerState'
import { postPowerSignature } from './fetchers/postPowerSignature'
import { isConfirmedPowerState } from './validators/isConfirmedPowerState'

/** Sign the acceptance of one power and return the confirmed state the received list then prints for it. */
export const signPowerAcceptance = async (
  client: HttpClient,
  id: string,
  form: HtmlForm,
  screenUrl: string,
): Promise<string> =>
  guardAct(
    `AEAT: power ${id} may or may not be accepted; check its state (\`aeat apoderamientos --tipo recibidos\`, or the sede) before trying again`,
    async () => {
      await postPowerSignature(client, form, screenUrl)
      const state = await fetchReceivedPowerState(client, id)
      if (!isConfirmedPowerState(state))
        throw new Error(
          state === ''
            ? 'the signature was sent, but the received list does not show the power'
            : `the signature was sent, but the received list says "${state}"`,
        )
      return state
    },
  )
