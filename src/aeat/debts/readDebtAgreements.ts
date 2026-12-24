import type { HttpClient } from '../../http/types/HttpClient'
import { fetchAgreements } from './fetchers/fetchAgreements'
import type { DebtAgreements } from './types/DebtAgreements'

/** The SRAF agreements for a debt report; a failed read becomes a note, so the debts already read are kept. */
export const readDebtAgreements = async (
  client: HttpClient,
): Promise<DebtAgreements> => {
  try {
    return { agreements: await fetchAgreements(client) }
  } catch (error) {
    return {
      agreements: [],
      agreementsNote: `SRAF agreements not read, so this list proves nothing: ${error instanceof Error ? error.message : String(error)}`,
    }
  }
}
