import { parseCsvCode } from '../../filings/parsers/parseCsvCode'
import type { TaxAddressReceipt } from '../../taxAddress/types/TaxAddressReceipt'
import { isM036Presented } from '../../taxAddress/validators/isM036Presented'

/**
 * Whether the form's answers prove a filing: the AEAT's success sentence, a
 * CSV, a justificante number or the receipt PDF's view. No refused send has
 * been captured, so anything else counts as unknown, never as filed: a label
 * that only mentions a justificante may be the refusal of a duplicate.
 */
export const isFilingConfirmed = (
  text: string,
  receipt: TaxAddressReceipt,
): boolean =>
  isM036Presented(text) ||
  parseCsvCode(receipt.urls.join(' ')) !== undefined ||
  receipt.urls.some((url) => /\/view\/.*\.pdf$/.test(url)) ||
  /^(?:n\S+ (?:de )?)?justificante:?\s*\d{13}/im.test(receipt.labels.join('\n'))
