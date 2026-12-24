import type { HttpClient } from '../../http/types/HttpClient'
import { openAeatSession } from '../session/openAeatSession'
import { fetchPaymentReceipt } from './fetchers/fetchPaymentReceipt'
import { fetchPaymentsPage } from './fetchers/fetchPaymentsPage'
import { paymentListNotes } from './mappers/paymentListNotes'
import { sumPaymentTotal } from './mappers/sumPaymentTotal'
import { parsePaymentRows } from './parsers/parsePaymentRows'
import { readPaymentHistory } from './parsers/readPaymentHistory'
import type { AeatPayment } from './types/AeatPayment'
import type { AeatPaymentsReport } from './types/AeatPaymentsReport'
import { writePaymentReceipt } from './writePaymentReceipt'

/**
 * Every payment MisPagos lists for the certificate holder, with the official
 * receipt PDFs downloaded when an output directory is given.
 */
export const listAeatPayments = async (
  client: HttpClient,
  nif: string,
  outDir: string | undefined,
): Promise<AeatPaymentsReport> => {
  await openAeatSession(client)
  const { entity, table } = readPaymentHistory(await fetchPaymentsPage(client))
  const rows = parsePaymentRows(table)
  const payments: AeatPayment[] = []
  for (const row of rows) {
    if (outDir === undefined || row.nrc === undefined) {
      payments.push(row)
      continue
    }
    const pdf = await fetchPaymentReceipt(client, row.nrc)
    const pdfPath = await writePaymentReceipt(outDir, row.nrc, pdf)
    payments.push({ ...row, pdfPath })
  }
  return {
    nif,
    entity,
    payments,
    total: sumPaymentTotal(payments),
    notes: paymentListNotes(payments),
  }
}
