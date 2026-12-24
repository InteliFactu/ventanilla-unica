import type { HttpClient } from '../../http/types/HttpClient'
import { postNotificationAcceptance } from './fetchers/postNotificationAcceptance'
import { acceptanceFromStatus } from './mappers/acceptanceFromStatus'
import type { AppearanceOutcome } from './types/AppearanceOutcome'

/**
 * Send the acceptance and say what its answer proves. When the answer is lost
 * or is a server error, DEHU may have applied it, so the outcome is unknown.
 */
export const sendAcceptance = async (
  client: HttpClient,
  bearer: string,
  reference: string,
): Promise<Pick<AppearanceOutcome, 'accepted' | 'status' | 'error'>> => {
  const advice =
    'the acceptance was sent and may or may not be done, with its deadlines running; check `dehu list --state all` before trying again'
  try {
    const status = await postNotificationAcceptance(client, bearer, reference)
    const accepted = acceptanceFromStatus(status)
    return accepted === 'unknown'
      ? { accepted, status, error: `DEHU: ${advice}` }
      : { accepted, status }
  } catch (error) {
    const cause = error instanceof Error ? error.message : String(error)
    return { accepted: 'unknown', error: `DEHU: ${advice} (cause: ${cause})` }
  }
}
