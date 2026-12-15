import type { InformativeFiling } from '../../informatives/types/InformativeFiling'
import type { WithdrawalPage } from './WithdrawalPage'

/** The filing, the baja URL its detail page offers and the baja confirmation page, all verified. */
export type WithdrawalLocation = {
  readonly filing: InformativeFiling
  readonly bajaUrl: string
  readonly page: WithdrawalPage
}
