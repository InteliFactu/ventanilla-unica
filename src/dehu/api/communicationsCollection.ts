import { dehuUrls } from './dehuUrls'
import type { MonthlyCollection } from './types/MonthlyCollection'

/**
 * Communications (comunicaciones), filtered by the date they were made
 * available. DEHU answers 400 `communications-appear-date-range-missing-error`
 * without that window.
 */
export const communicationsCollection: MonthlyCollection = {
  url: dehuUrls.communications,
  dateFilter: 'availabilityDate',
  referer: dehuUrls.communicationsPage,
}
