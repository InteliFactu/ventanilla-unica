import type { HttpClient } from '../../../http/types/HttpClient'
import { read111Cents } from '../../../tools/model111/validators/read111Cents'
import { readVerifiedHistory } from '../../accountPayment/readVerifiedHistory'
import { parsePaymentRows } from '../../payments/parsers/parsePaymentRows'
import type { Return111 } from '../types/Return111'

/** Require the holder's own payment for this exact model, exercise, period and amount. */
export const validate111Nrc = async (
  client: HttpClient,
  data: Return111,
  nrc: string,
): Promise<void> => {
  const { table } = await readVerifiedHistory(client)
  const paid = parsePaymentRows(table).some(
    (row) =>
      row.nrc === nrc &&
      row.modelo === '111' &&
      row.ejercicio === data.ejercicio &&
      row.periodo === data.periodo &&
      Math.round(row.importe.amount * 100) === read111Cents(data.result),
  )
  if (!paid)
    throw new Error(
      'NRC does not match this return in MisPagos. Check the existing payment before proceeding.',
    )
}
