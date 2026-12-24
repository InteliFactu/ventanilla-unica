import type { HttpClient } from '../../http/types/HttpClient'
import { keepAfterAct } from '../../write/keepAfterAct'
import { fetchRegistryReport } from '../registries/fetchers/fetchRegistryReport'
import { saveRegistryDocuments } from '../registries/writers/saveRegistryDocuments'
import type { RegFilingReceipt } from './types/RegFilingReceipt'

/** Read a signed entry back and save its documents. The entry is filed, so what fails here is only reported. */
export const readFiledEntry = async (
  client: HttpClient,
  token: string,
  uuid: string,
  outDir: string | undefined,
): Promise<RegFilingReceipt> => {
  const report = await keepAfterAct(async () =>
    fetchRegistryReport(client, token, uuid, undefined),
  )
  const { documents } = report
  if (outDir === undefined || documents === undefined)
    return { uuid, ...report }
  const saved = await keepAfterAct(async () => ({
    saved: await saveRegistryDocuments(client, token, documents, outDir),
  }))
  return { uuid, ...report, ...saved }
}
