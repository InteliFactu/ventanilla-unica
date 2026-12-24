import { htmlToText } from '../../../html/htmlToText'
import { parseFilingReceipt } from '../parsers/parseFilingReceipt'
import { readFilingAlert } from '../parsers/readFilingAlert'
import type { DocumentFilingReceipt } from '../types/DocumentFilingReceipt'
import { isUnsentForm } from './isUnsentForm'

/**
 * The receipt an answer to a signed request proves: a registry number or a CSV
 * printed on the page, no alert, and no form left to sign. The sede answers
 * refusals and expired sessions with a 200 too, so anything else throws
 * `advice` with what the page said. A CSV found only in a link may belong to a
 * supplied file and proves nothing.
 */
export const confirmFiling = (
  html: string,
  advice: string,
  answerPath?: string,
): DocumentFilingReceipt => {
  const receipt = parseFilingReceipt(html)
  const alert = readFilingAlert(html)
  const text = htmlToText(html)
  const { csv, registro } = receipt
  const isProven =
    registro !== undefined || (csv !== undefined && text.includes(csv))
  if (alert === undefined && isProven && !isUnsentForm(html)) return receipt
  const seen = registro ?? csv
  const cause = [
    alert ??
      `the answer does not confirm the registration: ${text.slice(0, 300)}`,
    ...(seen === undefined ? [] : [`the page also carries ${seen}`]),
    ...(answerPath === undefined ? [] : [`answer kept in ${answerPath}`]),
  ].join('; ')
  throw new Error(`${advice} (cause: ${cause})`)
}
