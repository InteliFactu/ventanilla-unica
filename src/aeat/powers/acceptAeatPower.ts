import type { HttpClient } from '../../http/types/HttpClient'
import { openAeatSession } from '../session/openAeatSession'
import { fetchReceivedPowerDetail } from './acceptance/fetchers/fetchReceivedPowerDetail'
import { postPowerConfirmation } from './acceptance/fetchers/postPowerConfirmation'
import { readPowerDetailForm } from './acceptance/parsers/readPowerDetailForm'
import { signPowerAcceptance } from './acceptance/signPowerAcceptance'
import type { AeatPowerAcceptance } from './acceptance/types/AeatPowerAcceptance'

/**
 * `aeat aceptar-apoderamiento`: the apoderado's acceptance of ONE received
 * power, by reference. Refuses a power that is not in the received list, is
 * not addressed to `--nif`, or no longer offers the confirmation. Without
 * `confirmed` it stops after reading the detail page; confirmed, it posts the
 * acceptance and reports it only when the received list shows it confirmed.
 */
export const acceptAeatPower = async (
  client: HttpClient,
  nif: string,
  id: string,
  confirmed: boolean,
): Promise<AeatPowerAcceptance> => {
  await openAeatSession(client)
  const { url: detailUrl, form } = await fetchReceivedPowerDetail(
    client,
    nif,
    id,
  )
  const plan = {
    nif,
    id,
    procedure: form.fields['fTramite'] ?? '',
    grantor: form.fields['fNifPoderdante'] ?? '',
  }
  if (!confirmed) return { ...plan, applied: false, stateAfter: '' }
  const screenUrl = form.action.replace(/[^/]*$/, 'ApoderaConfirmacion')
  const screen = await postPowerConfirmation(client, form, detailUrl)
  const signForm = readPowerDetailForm(screen, screenUrl, id)
  if (!signForm || signForm.fields['fNifApoderado'] !== nif)
    throw new Error(
      `AEAT: the confirmation screen for power ${id} is not the expected one`,
    )
  const stateAfter = await signPowerAcceptance(client, id, signForm, screenUrl)
  return { ...plan, applied: true, stateAfter }
}
