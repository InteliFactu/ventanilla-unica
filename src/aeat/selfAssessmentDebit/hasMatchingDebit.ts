import type { HttpClient } from '../../http/types/HttpClient'
import { readVerifiedHistory } from '../accountPayment/readVerifiedHistory'
import { euroTextToCents } from '../paymentLetter/mappers/euroTextToCents'
import type { DebitFields } from './types/DebitFields'

/** Match the table cells even when a previous payment has no download link. */
export const hasMatchingDebit = async (
  client: HttpClient,
  fields: DebitFields,
): Promise<boolean> => {
  const { rows } = await readVerifiedHistory(client)
  const model = [fields.idmod, fields.idejf, fields.idper].join('/')
  return rows.some(
    (row) =>
      row[1]?.replaceAll(/\s/g, '') === model &&
      euroTextToCents((row[3] ?? '').replace(/[\s€\u0080]+$/, '')) ===
        euroTextToCents(fields.idimp),
  )
}
