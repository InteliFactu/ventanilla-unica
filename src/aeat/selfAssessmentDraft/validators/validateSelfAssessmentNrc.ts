import type { HttpClient } from '../../../http/types/HttpClient'
import { readVerifiedHistory } from '../../accountPayment/readVerifiedHistory'
import { euroTextToCents } from '../../paymentLetter/mappers/euroTextToCents'
import { parsePaymentRows } from '../../payments/parsers/parsePaymentRows'
import type { DraftFileHeader } from '../types/DraftFileHeader'

/** Require the holder's own MisPagos payment for this 303's exercise, period and result. */
export const validateSelfAssessmentNrc = async (
  client: HttpClient,
  header: DraftFileHeader,
  resultado: string,
  nrc: string,
): Promise<void> => {
  const { table } = await readVerifiedHistory(client)
  const paid = parsePaymentRows(table).some(
    (row) =>
      row.nrc === nrc &&
      row.modelo === '303' &&
      row.ejercicio === header.ejercicio &&
      row.periodo === header.periodo &&
      Math.round(row.importe.amount * 100) === euroTextToCents(resultado),
  )
  if (!paid)
    throw new Error(
      'NRC does not match this return in MisPagos. Check the existing payment before proceeding.',
    )
}
