/**
 * A DEHU resource read one month at a time: its API URL, the date field its
 * month filter is keyed on, and the page the API expects as referer.
 */
export type MonthlyCollection = {
  readonly url: string
  readonly dateFilter: string
  readonly referer: string
}
