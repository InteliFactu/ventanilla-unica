import { fetchFilingPdf } from '../../filings/fetchers/fetchFilingPdf'
import { parseCsvCode } from '../../filings/parsers/parseCsvCode'
import type { DraftSession } from '../types/DraftSession'
import type { ReceiptPdf } from '../types/ReceiptPdf'
import type { SelfAssessmentReceipt } from '../types/SelfAssessmentReceipt'

/** Download the receipt a filed form points at: by its CSV, or else from the form's own PDF view. */
export const fetchReceiptPdf = async (
  session: DraftSession,
  receipt: SelfAssessmentReceipt,
): Promise<ReceiptPdf> => {
  const csv = parseCsvCode(receipt.urls.join(' '))
  const view = `${session.zkauUrl.slice(session.baseUrl.length)}/view/`
  const path = receipt.urls.find(
    (url) => url.startsWith(view) && url.endsWith('.pdf'),
  )
  const pdf = csv
    ? await fetchFilingPdf(session.client, csv)
    : path
      ? (await session.client.request(session.baseUrl + path)).body
      : undefined
  if (!pdf?.subarray(0, 5).equals(Buffer.from('%PDF-')))
    throw new Error('Missing receipt PDF')
  return { pdf, csv: csv ?? '' }
}
