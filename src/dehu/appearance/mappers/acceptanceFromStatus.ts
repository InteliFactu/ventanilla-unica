import type { AppearanceOutcome } from '../types/AppearanceOutcome'

/** What the HTTP status of the acceptance proves: 200 accepted, 4xx refused, anything else neither. */
export const acceptanceFromStatus = (
  status: number,
): AppearanceOutcome['accepted'] => {
  const accepted = 200
  const firstClientError = 400
  const firstServerError = 500
  if (status === accepted) return true
  return status >= firstClientError && status < firstServerError
    ? false
    : 'unknown'
}
