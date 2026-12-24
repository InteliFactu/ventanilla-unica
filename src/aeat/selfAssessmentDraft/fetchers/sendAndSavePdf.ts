import { keepAfterAct } from '../../../write/keepAfterAct'
import { writeNewFile } from '../../../write/writeNewFile'
import { parseCsvCode } from '../../filings/parsers/parseCsvCode'
import type { DraftFileHeader } from '../types/DraftFileHeader'
import type { DraftSession } from '../types/DraftSession'
import type { ReceiptTarget } from '../types/ReceiptTarget'
import type { SavedReceipt } from '../types/SavedReceipt'
import { fetchReceiptPdf } from './fetchReceiptPdf'
import { sendAndKeepAnswers } from './sendAndKeepAnswers'

/**
 * THE ACT: sign and send from the open dialog, then save the receipt PDF as
 * `pdfName`. Never retry: each send files the return again. Once the filing is
 * proven, a receipt that cannot be saved comes back as `saveError`.
 */
export const sendAndSavePdf = async (
  session: DraftSession,
  dialogAnswer: string,
  header: DraftFileHeader,
  { outDir, pdfName }: ReceiptTarget,
): Promise<SavedReceipt> => {
  const receipt = await sendAndKeepAnswers(
    session,
    dialogAnswer,
    header,
    outDir,
  )
  const saved = await keepAfterAct(async () => {
    const pdf = await fetchReceiptPdf(session, receipt)
    return { pdfPath: await writeNewFile(outDir, pdfName, pdf) }
  })
  return { ...receipt, csv: parseCsvCode(receipt.urls.join(' ')), ...saved }
}
