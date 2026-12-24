import type { DeadlineGroup } from './DeadlineGroup'

/** The deadlines falling in one calendar year, as read from the AEAT pages listed in `sources`. */
export type VerifiedCalendar = {
  readonly year: number
  /** What the year covers, when it is not every deadline of the AEAT calendar. */
  readonly coverage?: string
  readonly sources: readonly string[]
  readonly groups: readonly DeadlineGroup[]
}
