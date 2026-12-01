import type { HttpClient } from '../../http/types/HttpClient'
import { openAeatSession } from '../session/openAeatSession'
import { fetchReceivedPowerDetail } from './acceptance/fetchers/fetchReceivedPowerDetail'
import { postPowerConfirmation } from './acceptance/fetchers/postPowerConfirmation'
import { postPowerSignature } from './acceptance/fetchers/postPowerSignature'
import { readPowerDetailForm } from './acceptance/parsers/readPowerDetailForm'
import type { AeatPowerAcceptance } from './acceptance/types/AeatPowerAcceptance'
import { listAeatPowers } from './listAeatPowers'

/**
 * `aeat aceptar-apoderamiento`: the apoderado's acceptance of ONE received
 * power, by reference. Refuses a power that is not in the received list, is
 * not addressed to `--nif`, or no longer offers the confirmation. Without
 * `confirmed` it stops after reading the detail page; confirmed, it posts the
 * acceptance and re-reads the received list to report the state.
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
  await postPowerSignature(client, signForm, screenUrl)
  const { powers } = await listAeatPowers(client, nif, 'received')
  const row = powers.find((power) => power['Núm. Referencia'] === id)
  return { ...plan, applied: true, stateAfter: row?.['Estado Actual'] ?? '' }
}
