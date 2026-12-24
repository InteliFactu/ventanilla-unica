import type { HttpClient } from '../../http/types/HttpClient'
import { listRiskRequests } from '../status/listRiskRequests'
import type { ListedRequests } from './types/ListedRequests'

/** List the requests after a submit; a failure is a note, so it never hides the answer of the submit. */
export const listRequestsAfterSubmit = async (
  client: HttpClient,
): Promise<ListedRequests> => {
  try {
    return { requests: await listRiskRequests(client), notes: [] }
  } catch (error) {
    const cause = error instanceof Error ? error.message : String(error)
    return {
      requests: [],
      notes: [
        `the request list could not be read after the submit (${cause}); check it with \`cirbe estado\``,
      ],
    }
  }
}
