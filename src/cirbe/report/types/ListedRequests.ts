import type { RiskRequest } from '../../types/RiskRequest'

/** The request list read right after a submit, and a note when it could not be read. */
export type ListedRequests = {
  readonly requests: readonly RiskRequest[]
  readonly notes: readonly string[]
}
