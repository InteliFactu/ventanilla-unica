import type { HttpClient } from '../../http/types/HttpClient'
import type { HttpResponse } from '../../http/types/HttpResponse'
import { walkSamlChain } from '../../sepe/session/walkSamlChain'
import { loginWithCertificate } from '../session/loginWithCertificate'
import { registradoresHeaders } from '../session/registradoresHeaders'
import { chooseActingUser } from './chooseActingUser'
import { fetchActingUsers } from './fetchers/fetchActingUsers'
import { notificationsUrls } from './notificationsUrls'
import { parseSedeJson } from './parsers/parseSedeJson'
import { selectActingUser } from './selectors/selectActingUser'
import type { RegistradoresAccessAnswer } from './types/RegistradoresAccessAnswer'
import type { RegistradoresNotificationsSession } from './types/RegistradoresNotificationsSession'

/** Log in, choose who to act as, and open the notifications application. */
export const openNotificationsSession = async (
  client: HttpClient,
  wantedUser?: string,
): Promise<RegistradoresNotificationsSession> => {
  await loginWithCertificate(client)
  const users = await fetchActingUsers(client)
  const actingAs = selectActingUser(users, wantedUser)
  if (actingAs) await chooseActingUser(client, actingAs)
  const headers = registradoresHeaders
  const ask = async (): Promise<HttpResponse> =>
    client.request(`${notificationsUrls.api}/usuario`, { headers })
  // The first call only opens the service provider's session and ends on the web application.
  await walkSamlChain(client, await ask(), headers)
  const { acceso } = parseSedeJson(
    await ask(),
    'the notifications session',
  ) as RegistradoresAccessAnswer
  if (acceso !== 'OK')
    throw new Error(
      `registradores: no access to the notifications (${String(acceso)})`,
    )
  return { users, actingAs }
}
