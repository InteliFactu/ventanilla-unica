import type { NotificationApiItem } from '../types/NotificationApiItem'
import { rawNotificationItems } from './rawNotificationItems'
import { readNotificationApiItem } from './readNotificationApiItem'

/** The validated `items` array of a DEHU notifications API response body; malformed entries are skipped. */
export const notificationApiItems = (
  json: unknown,
): readonly NotificationApiItem[] =>
  rawNotificationItems(json)
    .map((raw) => readNotificationApiItem(raw))
    .filter((item): item is NotificationApiItem => item !== undefined)
