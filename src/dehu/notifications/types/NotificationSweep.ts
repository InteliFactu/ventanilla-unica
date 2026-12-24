import type { Notification } from './Notification'

/** The notifications one paged sweep collected and how many pages it read. */
export type NotificationSweep = {
  readonly notifications: readonly Notification[]
  readonly pages: number
  /** Items DEHU listed that could not be read; absent when there are none. */
  readonly skipped?: number
}
