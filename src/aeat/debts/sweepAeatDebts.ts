import type { HttpClient } from '../../http/types/HttpClient'
import { openAeatSession } from '../session/openAeatSession'
import { parseEntityName } from '../session/parseEntityName'
import { fetchDebtDetail } from './fetchers/fetchDebtDetail'
import { fetchDebtList } from './fetchers/fetchDebtList'
import { buildDebt } from './mappers/buildDebt'
import { sumDebtTotals } from './mappers/sumDebtTotals'
import { parseDebtDetail } from './parsers/parseDebtDetail'
import { parseDebtRows } from './parsers/parseDebtRows'
import { parseNoDebtsHint } from './parsers/parseNoDebtsHint'
import { parsePendingNotificationsGate } from './parsers/parsePendingNotificationsGate'
import { readDebtAgreements } from './readDebtAgreements'
import type { AeatDebtReport } from './types/AeatDebtReport'
import type { Debt } from './types/Debt'

/**
 * Read-only AEAT debt sweep for one NIF: open the session, read the pending
 * debts with their detail, and read every SRAF deferral agreement. SRAF
 * lists only the certificate holder's agreements whatever NIF is asked
 * (checked 2026-11-18), so callers skip them for another NIF.
 */
export const sweepAeatDebts = async (
  client: HttpClient,
  nif: string,
  withAgreements = true,
): Promise<AeatDebtReport> => {
  await openAeatSession(client)
  const listHtml = await fetchDebtList(client, nif)
  const rows = parseDebtRows(listHtml)
  const entity = parseEntityName(listHtml)
  const hint = rows.length === 0 ? parseNoDebtsHint(listHtml) : undefined
  const gate =
    rows.length === 0 ? parsePendingNotificationsGate(listHtml) : undefined
  if (gate !== undefined)
    throw new Error(
      `AEAT: debt list locked: ${gate} It opens once they are notified (dehu list shows them; opening one is comparecer)`,
    )
  // The identification form and error pages can show the holder's name.
  if (rows.length === 0 && hint === undefined)
    throw new Error(
      'AEAT: unexpected page instead of the debt list. A notification still pending at the AEAT can cause it, even one accepted at DEHU: `aeat comparecer` without --confirmar lists them',
    )
  const debts: Debt[] = []
  for (const row of rows) {
    const detailHtml = await fetchDebtDetail(client, nif, row.clave)
    debts.push(buildDebt(row, parseDebtDetail(detailHtml)))
  }
  const agreements = withAgreements
    ? await readDebtAgreements(client)
    : {
        agreements: [],
        agreementsNote:
          'SRAF agreements not read: SRAF lists only the certificate holder’s, not those of this NIF',
      }
  return {
    nif,
    entity,
    debts,
    ...agreements,
    totals: sumDebtTotals(debts),
    hint,
  }
}
