import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fetchFilingPdf } from '../../filings/fetchers/fetchFilingPdf'
import { parseCsvCode } from '../../filings/parsers/parseCsvCode'
import { sendAndKeepAnswers } from '../../selfAssessmentDraft/fetchers/sendAndKeepAnswers'
import type { DraftSession } from '../../selfAssessmentDraft/types/DraftSession'
import type { Return111 } from '../types/Return111'

/** Never retry a submission when the receipt or the response is missing. */
export const save111Receipt = async (
  session: DraftSession,
  dialog: string,
  data: Return111,
  out: string,
): Promise<string> => {
  const receipt = await sendAndKeepAnswers(session, dialog, data, out)
  const csv = parseCsvCode(receipt.urls.join(' '))
  const path = receipt.urls.find(
    (url) =>
      url.startsWith('/wlpl/OV17-M111/zkau/view/') && url.endsWith('.pdf'),
  )
  const pdf = csv
    ? await fetchFilingPdf(session.client, csv)
    : path
      ? (await session.client.request(session.baseUrl + path)).body
      : undefined
  if (!pdf?.subarray(0, 5).equals(Buffer.from('%PDF-')))
    throw new Error('Missing receipt PDF')
  const target = join(out, `111-${data.ejercicio}-${data.periodo}.pdf`)
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- explicit CLI output directory
  await writeFile(target, pdf, { mode: 0o600, flag: 'wx' })
  return target
}
