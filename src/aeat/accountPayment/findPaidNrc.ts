import type { HttpClient } from '../../http/types/HttpClient'
import { parsePaymentRows } from '../payments/parsers/parsePaymentRows'
import { readVerifiedHistory } from './readVerifiedHistory'

/** Read a verified payment history before deciding that a document can be debited. */
export const findPaidNrc = async (
  client: HttpClient,
  justificante: string,
): Promise<string | undefined> => {
  const { table, rows } = await readVerifiedHistory(client)
  const reference = justificante.toUpperCase()
  const payment = parsePaymentRows(table).find(
    (row) =>
      row.nrc?.toUpperCase().startsWith(reference) ||
      row.justificante.toUpperCase() === reference,
  )
  if (payment?.nrc) return payment.nrc
  if (rows.some((row) => row[2]?.toUpperCase() === reference))
    throw new Error(
      `AEAT: MisPagos lists justificante ${justificante} without an NRC; debit blocked`,
    )
  return undefined
}
