import type { Notification } from '../../notifications/types/Notification'

/** The result of one `listCommunications` call: the year, the communications, their count and the pages read. */
export type CommunicationListing = {
  readonly year: number
  readonly communications: readonly Notification[]
  readonly count: number
  readonly pages: number
}
