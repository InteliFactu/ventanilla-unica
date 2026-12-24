import type { HttpClient } from '../../../http/types/HttpClient'
import { apiHeaders } from '../../api/apiHeaders'
import { parseJsonResponse } from '../../api/parseJsonResponse'
import { realizedCollection } from '../../api/realizedCollection'
import type { MonthlyCollection } from '../../api/types/MonthlyCollection'
import { parseRealizedNotificationPage } from '../parsers/parseRealizedNotificationPage'
import { rawNotificationItems } from '../parsers/rawNotificationItems'
import { realizedMonthWindow } from '../realizedMonthWindow'
import type { Notification } from '../types/Notification'
import type { NotificationSweep } from '../types/NotificationSweep'

/**
 * Read every realized notification (or, with `collection`, every
 * communication) of one calendar year. DEHU rejects any date window wider
 * than a month, so the year is swept one month at a time, each paged until a
 * short page ends it. An item that cannot be read is counted in `skipped`.
 */
export const fetchRealizedNotifications = async (
  client: HttpClient,
  authData: string,
  year: number,
  collection: MonthlyCollection = realizedCollection,
): Promise<NotificationSweep> => {
  const pageSize = 100
  const notifications: Notification[] = []
  let pages = 0
  let skipped = 0
  for (let month = 1; month <= 12; month += 1) {
    const window = realizedMonthWindow(year, month)
    for (let page = 1; ; page += 1) {
      const params = new URLSearchParams({
        [`${collection.dateFilter}[left_date]`]: window.from,
        [`${collection.dateFilter}[right_date]`]: window.to,
        page: String(page),
        limit: String(pageSize),
      })
      const response = await client.request(
        `${collection.url}?${params.toString()}`,
        { headers: apiHeaders(authData), referer: collection.referer },
      )
      const label = `${collection.dateFilter} ${window.from}`
      if (response.status !== 200)
        throw new Error(
          `DEHU: ${label} answered HTTP ${String(response.status)}`,
        )
      const json = parseJsonResponse(response, label)
      const parsed = parseRealizedNotificationPage(json)
      const listed = rawNotificationItems(json).length
      pages += 1
      skipped += listed - parsed.length
      notifications.push(...parsed)
      if (listed < pageSize) break
    }
  }
  return { notifications, pages, ...(skipped > 0 && { skipped }) }
}
