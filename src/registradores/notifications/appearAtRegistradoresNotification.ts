import type { HttpClient } from '../../http/types/HttpClient'
import { confirmAppearance } from './confirmAppearance'
import { fetchNotifications } from './fetchers/fetchNotifications'
import { openNotificationsSession } from './openNotificationsSession'
import { selectPendingNotification } from './selectors/selectPendingNotification'
import type { RegistradoresAppearanceRequest } from './types/RegistradoresAppearanceRequest'
import type { RegistradoresAppearanceResult } from './types/RegistradoresAppearanceResult'

/**
 * `registradores comparecer`: find the pending notification (a read) and
 * plan; only with `confirm` accept it, which STARTS its legal deadlines, and
 * save its documents. Success is what the listing says afterwards.
 */
export const appearAtRegistradoresNotification = async (
  client: HttpClient,
  request: RegistradoresAppearanceRequest,
): Promise<RegistradoresAppearanceResult> => {
  const { id, outDir } = request
  const { actingAs } = await openNotificationsSession(client, request.user)
  const notification = selectPendingNotification(
    await fetchNotifications(client),
    id,
  )
  const base = {
    action: `comparecer Registradores notification ${id}`,
    actingAs: actingAs?.nombre,
    notification,
    plan: [
      'Identify again with the certificate and accept the notification: it counts as notified today and its legal deadlines start.',
      outDir === undefined
        ? 'Nothing is saved without --out.'
        : `Save its documents and voucher under ${outDir}.`,
    ],
  }
  if (!request.confirm)
    return {
      ...base,
      executed: false,
      notes: ['Nothing accepted. Repeat with --confirmar si to accept it.'],
    }
  const receipt = await confirmAppearance(client, id, outDir)
  return { ...base, executed: true, receipt, notes: [] }
}
