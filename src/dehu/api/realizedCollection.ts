import { dehuUrls } from './dehuUrls'
import type { MonthlyCollection } from './types/MonthlyCollection'

/** Realized notifications, filtered by the date they were resolved. */
export const realizedCollection: MonthlyCollection = {
  url: dehuUrls.realized,
  dateFilter: 'finalDate',
  referer: dehuUrls.notificationsPage,
}
