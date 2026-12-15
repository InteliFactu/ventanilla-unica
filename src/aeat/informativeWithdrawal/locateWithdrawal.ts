import type { HttpClient } from '../../http/types/HttpClient'
import { fetchInformativeDetail } from '../informatives/fetchers/fetchInformativeDetail'
import { fetchInformativesPage } from '../informatives/fetchers/fetchInformativesPage'
import { parseInformativeRows } from '../informatives/parsers/parseInformativeRows'
import { fetchWithdrawalPage } from './fetchers/fetchWithdrawalPage'
import { parseWithdrawalLink } from './parsers/parseWithdrawalLink'
import { parseWithdrawalPage } from './parsers/parseWithdrawalPage'
import { selectWithdrawalFiling } from './selectors/selectWithdrawalFiling'
import type { WithdrawalLocation } from './types/WithdrawalLocation'
import type { WithdrawalQuery } from './types/WithdrawalQuery'
import { checkWithdrawalEstado } from './validators/checkWithdrawalEstado'
import { checkWithdrawalPage } from './validators/checkWithdrawalPage'

/**
 * Find the declaration in the filing list, follow its detail page to the baja
 * service and read the confirmation page. Everything here only displays; it
 * throws unless the page names exactly the requested declaration.
 */
export const locateWithdrawal = async (
  client: HttpClient,
  query: WithdrawalQuery,
): Promise<WithdrawalLocation> => {
  const filing = selectWithdrawalFiling(
    parseInformativeRows(await fetchInformativesPage(client, query.nif, query)),
    query,
  )
  checkWithdrawalEstado(filing.estado, query.justificante)
  const bajaUrl = parseWithdrawalLink(
    await fetchInformativeDetail(client, query.nif, filing.expediente),
  )
  if (bajaUrl === undefined)
    throw new Error(
      `AEAT: ${query.justificante} offers no "Baja de declaración por Sustitución" (state ${filing.estado}); nothing is done`,
    )
  const page = parseWithdrawalPage(await fetchWithdrawalPage(client, bajaUrl))
  checkWithdrawalPage(page, query, filing.expediente)
  return { filing, bajaUrl, page }
}
