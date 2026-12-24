import type { HttpClient } from '../../http/types/HttpClient'
import { keepAfterAct } from '../../write/keepAfterAct'
import { fetchCsvDocument } from '../csvDocument/fetchers/fetchCsvDocument'
import { saveCsvDocument } from '../csvDocument/saveCsvDocument'
import type { TaxAddressReceipt } from './types/TaxAddressReceipt'

/**
 * Save the filed 036 under `outDir`, by the CSV its receipt links to. The 036
 * is already filed, so a failure only adds `saveError` to the receipt.
 */
export const saveFiledM036 = async (
  client: HttpClient,
  nif: string,
  receipt: TaxAddressReceipt,
  outDir: string | undefined,
): Promise<TaxAddressReceipt> => {
  if (outDir === undefined) return receipt
  const saved = await keepAfterAct(async () => {
    const csv = /\bCSV=([A-Z0-9]{16})\b/i.exec(receipt.urls.join(' '))?.[1]
    if (csv === undefined)
      throw new Error(
        'the presentation answer links to no CSV; look for the 036 in `aeat expedientes`',
      )
    const pdf = await fetchCsvDocument(client, csv, nif)
    return { pdfPath: await saveCsvDocument(outDir, csv, pdf) }
  })
  return { ...receipt, ...saved }
}
