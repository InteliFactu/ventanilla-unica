import type { HttpClient } from '../../../../http/types/HttpClient'
import { fetchPowerList } from '../../fetchers/fetchPowerList'
import { parsePowerColumns } from '../../parsers/parsePowerColumns'
import { parsePowerRows } from '../../parsers/parsePowerRows'

/**
 * The "Estado Actual" the received list prints for one power; empty when the
 * page does not show it. A full page is read all the same: the row looked for
 * may be on it.
 */
export const fetchReceivedPowerState = async (
  client: HttpClient,
  id: string,
): Promise<string> => {
  const html = await fetchPowerList(client, 'received')
  const row = parsePowerRows(html, parsePowerColumns(html)).find(
    (power) => power['Núm. Referencia'] === id,
  )
  return row?.['Estado Actual'] ?? ''
}
