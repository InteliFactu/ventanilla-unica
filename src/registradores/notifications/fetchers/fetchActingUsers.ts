import type { HttpClient } from '../../../http/types/HttpClient'
import { registradoresHeaders } from '../../session/registradoresHeaders'
import { notificationsUrls } from '../notificationsUrls'
import { parseSedeJson } from '../parsers/parseSedeJson'
import type { RegistradoresActingUser } from '../types/RegistradoresActingUser'
import type { RegistradoresActingUsersAnswer } from '../types/RegistradoresActingUsersAnswer'

/** `usuarios-representar`: the users the certificate can act as, with their pending counts. */
export const fetchActingUsers = async (
  client: HttpClient,
): Promise<readonly RegistradoresActingUser[]> => {
  const response = await client.request(notificationsUrls.actingUsers, {
    headers: registradoresHeaders,
  })
  const answer = parseSedeJson(
    response,
    'usuarios-representar',
  ) as RegistradoresActingUsersAnswer
  return answer.usuarios ?? []
}
