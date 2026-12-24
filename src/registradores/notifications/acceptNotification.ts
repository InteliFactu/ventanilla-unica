import type { HttpClient } from '../../http/types/HttpClient'
import { walkSamlChain } from '../../sepe/session/walkSamlChain'
import { guardAct } from '../../write/guardAct'
import { registradoresHeaders } from '../session/registradoresHeaders'
import { notificationsUrls } from './notificationsUrls'
import { parseSedeJson } from './parsers/parseSedeJson'
import type { RegistradoresAcceptanceAnswer } from './types/RegistradoresAcceptanceAnswer'

/**
 * THE LEGAL ACT: accept one notification, which counts as notified now. The
 * web application first closes its session and identifies the holder again
 * with the certificate, so this does too; the acting user survives it. Only
 * a KO answer proves it was not accepted.
 */
export const acceptNotification = async (
  client: HttpClient,
  id: string,
): Promise<void> => {
  const headers = registradoresHeaders
  await client.request(notificationsUrls.logout, { headers })
  await walkSamlChain(
    client,
    await client.request(notificationsUrls.reauthenticate, { headers }),
    headers,
  )
  const answer = (await guardAct(
    `registradores: notification ${id} may or may not have been accepted; list the notifications (registradores notificaciones) before trying again`,
    async () =>
      parseSedeJson(
        await client.request(
          `${notificationsUrls.api}/${encodeURIComponent(id)}/aceptacion`,
          {
            method: 'POST',
            body: '',
            headers: { ...headers, 'Content-Type': 'text/plain' },
          },
        ),
        'the acceptance',
      ),
  )) as RegistradoresAcceptanceAnswer
  if (answer.estado === 'KO')
    throw new Error(
      `registradores: the sede refused the acceptance: ${answer.descripcionError ?? 'no reason given'}`,
    )
}
