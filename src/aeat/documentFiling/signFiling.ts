import type { HttpClient } from '../../http/types/HttpClient'
import { guardAct } from '../../write/guardAct'
import { keepAfterAct } from '../../write/keepAfterAct'
import { prepareOutDir } from '../../write/prepareOutDir'
import { writeNewFile } from '../../write/writeNewFile'
import { fetchFilingPdf } from '../filings/fetchers/fetchFilingPdf'
import { postFilingSignature } from './fetchers/postFilingSignature'
import { parseFilingReceipt } from './parsers/parseFilingReceipt'
import type { DocumentFilingReceipt } from './types/DocumentFilingReceipt'
import type { SignatureScreen } from './types/SignatureScreen'
import { confirmFiling } from './validators/confirmFiling'

/**
 * Sign the filing once and read its receipt. With outDir, keep the answer page
 * whatever it says and the justificante its CSV resolves to. A page that does
 * not prove the registration throws; once it does, a failed save is only
 * reported in the receipt.
 */
export const signFiling = async (
  client: HttpClient,
  screen: SignatureScreen,
  outDir: string | undefined,
): Promise<DocumentFilingReceipt> => {
  await prepareOutDir(outDir)
  const advice =
    'AEAT: the documents may or may not be filed; check the registry entries at the sede before filing them again'
  const { html } = await guardAct(advice, async () =>
    postFilingSignature(client, screen),
  )
  if (outDir === undefined) return confirmFiling(html, advice)
  const stem = `aeat-registro-${parseFilingReceipt(html).csv ?? 'sin-csv'}`
  const page = await keepAfterAct(async () => ({
    receiptPagePath: await writeNewFile(outDir, `${stem}.html`, html),
  }))
  const receipt = confirmFiling(html, advice, page.receiptPagePath)
  const { csv } = receipt
  if (csv === undefined) return { ...receipt, ...page }
  const pdf = await keepAfterAct(async () => ({
    justificantePath: await writeNewFile(
      outDir,
      `${stem}.pdf`,
      await fetchFilingPdf(client, csv),
    ),
  }))
  return { ...receipt, ...page, ...pdf }
}
