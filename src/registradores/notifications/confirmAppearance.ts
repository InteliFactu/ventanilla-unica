import type { HttpClient } from '../../http/types/HttpClient'
import { guardAct } from '../../write/guardAct'
import { acceptNotification } from './acceptNotification'
import { downloadNotificationFiles } from './downloadNotificationFiles'
import { fetchNotifications } from './fetchers/fetchNotifications'
import type { RegistradoresAppearanceReceipt } from './types/RegistradoresAppearanceReceipt'

/** Accept the notification, check in the listing that it counts as notified, and save its documents. */
export const confirmAppearance = async (
  client: HttpClient,
  id: string,
  outDir: string | undefined,
): Promise<RegistradoresAppearanceReceipt> => {
  await acceptNotification(client, id)
  const listed = await guardAct(
    `registradores: the acceptance of ${id} was sent, but the listing that proves it could not be read; list the notifications (registradores notificaciones) before trying again`,
    async () => fetchNotifications(client),
  )
  const notification = listed.find((item) => item.id === id)
  if (notification?.state !== 'NOTIFICADA')
    throw new Error(
      `registradores: the acceptance of ${id} was sent, but the listing says ${notification?.state ?? 'nothing about it'}; check the sede before trying again`,
    )
  return outDir === undefined
    ? { notification }
    : {
        notification,
        download: await downloadNotificationFiles(client, notification, outDir),
      }
}
