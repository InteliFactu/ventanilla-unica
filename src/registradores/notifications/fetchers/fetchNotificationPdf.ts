import type { HttpClient } from '../../../http/types/HttpClient'
import { registradoresHeaders } from '../../session/registradoresHeaders'
import { notificationsUrls } from '../notificationsUrls'

/** One PDF under a notification (`path` relative to it); anything that is not a PDF throws. */
export const fetchNotificationPdf = async (
  client: HttpClient,
  id: string,
  path: string,
): Promise<Buffer> => {
  const response = await client.request(
    `${notificationsUrls.api}/${encodeURIComponent(id)}/${path}`,
    {
      headers: { ...registradoresHeaders, Accept: 'application/octet-stream' },
    },
  )
  if (
    response.status !== 200 ||
    !response.body.subarray(0, 1024).includes('%PDF-')
  )
    throw new Error(
      `registradores: no PDF came back (HTTP ${String(response.status)})`,
    )
  return response.body
}
