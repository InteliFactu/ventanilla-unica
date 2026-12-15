import type { InformativeFiling } from '../../informatives/types/InformativeFiling'
import type { WithdrawalQuery } from '../types/WithdrawalQuery'

/** The one filing whose justificante is exactly the requested one; anything else is refused. */
export const selectWithdrawalFiling = (
  filings: readonly InformativeFiling[],
  query: WithdrawalQuery,
): InformativeFiling => {
  const found = filings.find(
    (filing) => filing.justificante === query.justificante,
  )
  if (!found)
    throw new Error(
      `AEAT: no modelo ${query.modelo} ${query.ejercicio} filed by ${query.nif} has justificante ${query.justificante}; nothing is withdrawn`,
    )
  return found
}
