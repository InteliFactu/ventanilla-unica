import { toNotification } from '../mappers/toNotification'
import type { Notification } from '../types/Notification'
import { notificationApiItems } from './notificationApiItems'
import { rawNotificationItems } from './rawNotificationItems'

/** Map one page of the pending-notifications API response to notifications, all in the `pending` state. */
export const parsePendingNotificationPage = (
  json: unknown,
): readonly Notification[] => {
  const items = notificationApiItems(json)
  if (items.length !== rawNotificationItems(json).length)
    throw new Error('DEHU: pending response contains an invalid notification')
  return items.map((item) =>
    toNotification(item, { state: 'pending', expiresAt: item.expirationDate }),
  )
}
