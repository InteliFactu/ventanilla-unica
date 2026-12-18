import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fetchFilingPdf } from '../../filings/fetchers/fetchFilingPdf'
import { parseCsvCode } from '../../filings/parsers/parseCsvCode'
import { sendAndKeepAnswers } from '../../selfAssessmentDraft/fetchers/sendAndKeepAnswers'
import type { DraftSession } from '../../selfAssessmentDraft/types/DraftSession'
import type { Receipt232 } from '../types/Receipt232'
import type { Return232 } from '../types/Return232'

/** THE ACT: sign and send from the open dialog, then save the receipt. Never retry: each send files the return again. */
export const save232Receipt = async (
  session: DraftSession,
  dialog: string,
  data: Return232,
  out: string,
): Promise<Receipt232> => {
  const header = {
    modelo: '232',
    ejercicio: data.ejercicio,
    periodo: data.periodo,
  }
  const receipt = await sendAndKeepAnswers(session, dialog, header, out)
  const csv = parseCsvCode(receipt.urls.join(' '))
  const path = receipt.urls.find(
    (url) =>
      url.startsWith('/wlpl/OVME-SOCI/zkau/view/') && url.endsWith('.pdf'),
  )
  const pdf = csv
    ? await fetchFilingPdf(session.client, csv)
    : path
      ? (await session.client.request(session.baseUrl + path)).body
      : undefined
  if (!pdf?.subarray(0, 5).equals(Buffer.from('%PDF-')))
    throw new Error('Missing receipt PDF')
  const pdfPath = join(out, `232-${data.ejercicio}-${data.periodo}.pdf`)
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- explicit CLI output directory
  await writeFile(pdfPath, pdf, { mode: 0o600, flag: 'wx' })
  return { pdfPath, csv: csv ?? '' }
}
