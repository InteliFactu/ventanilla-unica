import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fetchReceiptPdf } from '../../selfAssessmentDraft/fetchers/fetchReceiptPdf'
import { sendAndKeepAnswers } from '../../selfAssessmentDraft/fetchers/sendAndKeepAnswers'
import type { DraftFileHeader } from '../../selfAssessmentDraft/types/DraftFileHeader'
import type { DraftSession } from '../../selfAssessmentDraft/types/DraftSession'
import type { Receipt200 } from '../types/Receipt200'

/** THE ACT: sign and send from the open dialog, then save the receipt. Never retry: each send files the return again. */
export const save200Receipt = async (
  session: DraftSession,
  dialog: string,
  header: DraftFileHeader,
  out: string,
): Promise<Receipt200> => {
  try {
    const receipt = await sendAndKeepAnswers(session, dialog, header, out)
    const { pdf, csv } = await fetchReceiptPdf(session, receipt)
    const pdfPath = join(out, `200-${header.ejercicio}-justificante.pdf`)
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- explicit CLI output directory
    await writeFile(pdfPath, pdf, { mode: 0o600, flag: 'wx' })
    return { ...receipt, pdfPath, csv }
  } catch (error) {
    throw new Error(
      'Filing may have succeeded. Check aeat declaraciones --modelo 200 and the saved answers before retrying.',
      { cause: error },
    )
  }
}
