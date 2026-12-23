import type { HttpClient } from '../../http/types/HttpClient'
import { downloadNotificationFiles } from './downloadNotificationFiles'
import { fetchNotifications } from './fetchers/fetchNotifications'
import { openNotificationsSession } from './openNotificationsSession'
import { selectNotificationsById } from './selectors/selectNotificationsById'
import type { RegistradoresNotificationFiles } from './types/RegistradoresNotificationFiles'
import type { RegistradoresNotificationsQuery } from './types/RegistradoresNotificationsQuery'
import type { RegistradoresNotificationsResult } from './types/RegistradoresNotificationsResult'

/**
 * `registradores notificaciones`: the acting user's notifications and
 * communications. With `outDir` it saves the documents of those already
 * readable; a pending one is never opened here.
 */
export const listRegistradoresNotifications = async (
  client: HttpClient,
  query: RegistradoresNotificationsQuery,
): Promise<RegistradoresNotificationsResult> => {
  const { users, actingAs } = await openNotificationsSession(client, query.user)
  const notifications = selectNotificationsById(
    await fetchNotifications(client),
    query.ids,
  )
  const { outDir } = query
  const result = {
    actingAs: actingAs?.nombre,
    users: users.map((user) => ({
      name: user.nombre,
      kind: user.tipo,
      pending: user.notificacionesPendientes,
    })),
    notifications,
  }
  if (outDir === undefined) return result
  const downloads: RegistradoresNotificationFiles[] = []
  for (const item of notifications)
    if (item.hasContent)
      downloads.push(await downloadNotificationFiles(client, item, outDir))
  return { ...result, downloads }
}
