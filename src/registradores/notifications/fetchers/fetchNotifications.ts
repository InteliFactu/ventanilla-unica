import type { HttpClient } from '../../../http/types/HttpClient'
import { registradoresHeaders } from '../../session/registradoresHeaders'
import { mapRegistradoresNotification } from '../mappers/mapRegistradoresNotification'
import { notificationsUrls } from '../notificationsUrls'
import { parseSedeJson } from '../parsers/parseSedeJson'
import type { RegistradoresNotification } from '../types/RegistradoresNotification'
import type { RegistradoresNotificationsPage } from '../types/RegistradoresNotificationsPage'

/** Every notification and communication of the acting user, all pages. Listing opens none. */
export const fetchNotifications = async (
  client: HttpClient,
): Promise<readonly RegistradoresNotification[]> => {
  const notifications: RegistradoresNotification[] = []
  let pages = 1
  for (let page = 1; page <= pages; page += 1) {
    const answer = parseSedeJson(
      await client.request(
        `${notificationsUrls.api}?tamannoPagina=20&pagina=${String(page)}`,
        { headers: registradoresHeaders },
      ),
      'the notifications listing',
    ) as RegistradoresNotificationsPage
    notifications.push(
      ...(answer.elementos ?? []).map(mapRegistradoresNotification),
    )
    pages = answer.metadata?.totalPaginas ?? 1
  }
  return notifications
}
