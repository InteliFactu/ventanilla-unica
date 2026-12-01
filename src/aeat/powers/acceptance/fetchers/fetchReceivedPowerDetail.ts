import type { HttpClient } from '../../../../http/types/HttpClient'
import { fetchPowerList } from '../../fetchers/fetchPowerList'
import { findPowerDetailUrl } from '../parsers/findPowerDetailUrl'
import { readPowerDetailForm } from '../parsers/readPowerDetailForm'
import type { ReceivedPowerDetail } from '../types/ReceivedPowerDetail'
import { offersPowerConfirmation } from '../validators/offersPowerConfirmation'

/**
 * Read-only: open the detail page of one received power from the list and
 * return its form, refusing a power that is not listed, is not addressed to
 * `nif`, or no longer offers the apoderado's confirmation.
 */
export const fetchReceivedPowerDetail = async (
  client: HttpClient,
  nif: string,
  id: string,
): Promise<ReceivedPowerDetail> => {
  const url = findPowerDetailUrl(await fetchPowerList(client, 'received'), id)
  if (!url)
    throw new Error(`AEAT: power ${id} is not in the received apoderamientos`)
  const { text } = await client.request(url)
  const form = readPowerDetailForm(text, url, id)
  if (!form || form.fields['fNifApoderado'] !== nif)
    throw new Error(`AEAT: power ${id} is not addressed to ${nif}`)
  if (!offersPowerConfirmation(text))
    throw new Error(`AEAT: power ${id} no longer offers the confirmation`)
  return { url, form }
}
