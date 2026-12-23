import type { HttpClient } from '../../../http/types/HttpClient'
import { registradoresHeaders } from '../../session/registradoresHeaders'
import { notificationsUrls } from '../notificationsUrls'
import { parseSedeJson } from '../parsers/parseSedeJson'
import type { RegistradoresDocument } from '../types/RegistradoresDocument'
import type { RegistradoresDocumentsAnswer } from '../types/RegistradoresDocumentsAnswer'

/** `contenido`: the documents of a notification already accepted, or of a communication. */
export const fetchNotificationDocuments = async (
  client: HttpClient,
  id: string,
): Promise<readonly RegistradoresDocument[]> => {
  const response = await client.request(
    `${notificationsUrls.api}/${encodeURIComponent(id)}/contenido`,
    { headers: registradoresHeaders },
  )
  const answer = parseSedeJson(
    response,
    'the notification content',
  ) as RegistradoresDocumentsAnswer
  return answer.documentos ?? []
}
