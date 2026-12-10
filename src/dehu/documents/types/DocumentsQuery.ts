import type { MonthlyCollection } from '../../api/types/MonthlyCollection'

/** Which realized notifications (or communications) to download: a year, optionally narrowed to identifiers. */
export type DocumentsQuery = {
  readonly year: number
  readonly ids?: readonly string[] | undefined
  /** Realized notifications when absent. */
  readonly collection?: MonthlyCollection | undefined
}
