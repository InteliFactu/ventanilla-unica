import type { HttpClient } from '../../http/types/HttpClient'
import { parseTableRowCells } from '../debts/parsers/parseTableRowCells'
import { fetchPaymentsPage } from '../payments/fetchers/fetchPaymentsPage'
import { parseHolderName } from '../payments/parsers/parseHolderName'
import { stripInertPaymentMarkup } from '../payments/parsers/stripInertPaymentMarkup'
import { selectPaymentHistoryTable } from '../payments/selectors/selectPaymentHistoryTable'
import { hasCompletePaymentHistoryMarkup } from '../payments/validators/hasCompletePaymentHistoryMarkup'
import { isVerifiablePaymentHistoryRow } from './validators/isVerifiablePaymentHistoryRow'

import type { VerifiedHistory } from './types/VerifiedHistory'

export const readVerifiedHistory = async (
  client: HttpClient,
): Promise<VerifiedHistory> => {
  const html = stripInertPaymentMarkup(await fetchPaymentsPage(client))
  const table = selectPaymentHistoryTable(html)
  if (!parseHolderName(html) || table === undefined)
    throw new Error(
      'AEAT: MisPagos printed no payment history page; debit blocked',
    )
  if (!hasCompletePaymentHistoryMarkup(table))
    throw new Error(
      'AEAT: MisPagos history has incomplete table markup; debit blocked',
    )
  const rows = parseTableRowCells(table).slice(1)
  if (rows.length === 0 || !rows.every(isVerifiablePaymentHistoryRow))
    throw new Error(
      'AEAT: MisPagos did not establish whether the payment already exists; debit blocked',
    )
  return { table, rows }
}
