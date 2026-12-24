import type { HttpClient } from '../http/types/HttpClient'
import { fetchStaPage } from './fetchers/fetchStaPage'
import { fetchStaTab } from './fetchers/fetchStaTab'
import { notificationsFromDatasets } from './mappers/notificationsFromDatasets'
import { selectDistinctNotifications } from './selectors/selectDistinctNotifications'
import { openStaSession } from './session/openStaSession'
import { staOrigins } from './session/staOrigins'
import type { StaNotificationsListing } from './types/StaNotificationsListing'
import type { StaPortal } from './types/StaPortal'

/**
 * The holder's notifications at an STA sede: pending, accepted and rejected,
 * as interested party and as representative. Only the listings are read;
 * opening a pending notification counts as accepting it, so none is opened.
 */
export const listStaNotifications = async (
  client: HttpClient,
  portal: StaPortal,
): Promise<StaNotificationsListing> => {
  const origin = staOrigins[portal]
  await openStaSession(client, origin)
  const notifications = notificationsFromDatasets(
    await fetchStaPage(client, origin, 'SINGLE_NOTIF'),
  )
  for (const tabber of ['TABBER', 'REP_TABBER'])
    for (const tab of ['ACEPTADA', 'RECHAZADA'])
      notifications.push(
        ...notificationsFromDatasets(
          await fetchStaTab(client, origin, {
            pageCode: 'SINGLE_NOTIF',
            screenId: 'NOTIFICACIONES',
            tabber,
            tab,
          }),
        ),
      )
  const distinct = selectDistinctNotifications(notifications)
  return {
    host: new URL(origin).hostname,
    // One held in both roles is listed once per role and is still one to open.
    pending: new Set(
      distinct
        .filter((item) => item.tab === 'pendiente')
        .map((item, index) =>
          item.reference === ''
            ? String(index)
            : JSON.stringify([item.reference, item.expediente, item.recipient]),
        ),
    ).size,
    notifications: distinct,
  }
}
