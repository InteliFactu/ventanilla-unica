import { apiHeaders } from '../../api/apiHeaders'
import { asRecord } from '../../api/asRecord'
import { parseJsonResponse } from '../../api/parseJsonResponse'
import { realizedCollection } from '../../api/realizedCollection'
import type { FileDownloadRequest } from '../types/FileDownloadRequest'
import type { NotificationFileResponse } from '../types/NotificationFileResponse'

/**
 * One GET of a realized notification's (or a communication's) document or
 * voucher. Only `realized_notifications` and `communications` are ever read:
 * a pending notification's document is behind the comparecencia, which only
 * `dehu comparecer` performs.
 */
export const fetchNotificationFile = async ({
  client,
  authData,
  reference,
  kind,
  collection = realizedCollection,
}: FileDownloadRequest): Promise<NotificationFileResponse> => {
  const ok = 200
  const response = await client.request(
    `${collection.url}/${encodeURIComponent(reference)}/${kind}`,
    { headers: apiHeaders(authData), referer: collection.referer },
  )
  if (response.status !== ok) return { status: response.status }
  const body = asRecord(parseJsonResponse(response, `${kind} of ${reference}`))
  const content = body?.['content']
  const name = body?.['name']
  return {
    status: response.status,
    content: typeof content === 'string' ? content : undefined,
    name: typeof name === 'string' ? name : undefined,
  }
}
