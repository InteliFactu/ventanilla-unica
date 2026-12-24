import type { NotificationListing } from '../types/NotificationListing'
import type { NotificationSweep } from '../types/NotificationSweep'

/** Several paged sweeps as one listing; `skipped` appears only when an item could not be read. */
export const mergeSweeps = (
  sweeps: readonly NotificationSweep[],
): Omit<NotificationListing, 'state'> => {
  const notifications = sweeps.flatMap((sweep) => sweep.notifications)
  const pages = sweeps.reduce((total, sweep) => total + sweep.pages, 0)
  const skipped = sweeps.reduce(
    (total, sweep) => total + (sweep.skipped ?? 0),
    0,
  )
  return {
    notifications,
    count: notifications.length,
    pages,
    ...(skipped > 0 && { skipped }),
  }
}
