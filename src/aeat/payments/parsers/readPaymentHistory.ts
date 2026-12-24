import { selectPaymentHistoryTable } from '../selectors/selectPaymentHistoryTable'
import type { PaymentHistory } from '../types/PaymentHistory'
import { parseHolderName } from './parseHolderName'
import { stripInertPaymentMarkup } from './stripInertPaymentMarkup'

/** The holder and the payments table of a MisPagos page; an error page has neither and is refused. */
export const readPaymentHistory = (page: string): PaymentHistory => {
  const html = stripInertPaymentMarkup(page)
  const entity = parseHolderName(html)
  const table = selectPaymentHistoryTable(html)
  if (!entity || table === undefined)
    throw new Error(
      'AEAT: MisPagos printed no payment history page; the payments are unknown, not zero',
    )
  return { entity, table }
}
