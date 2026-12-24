import type { StaNotification } from '../types/StaNotification'

/**
 * The notifications without the repeated rows: the sede can list one more than
 * once (live 2026-12-16, three times). Only rows equal in every field are
 * dropped, and one without a reference is kept, as nothing identifies it.
 */
export const selectDistinctNotifications = (
  notifications: readonly StaNotification[],
): readonly StaNotification[] => {
  const seen = new Set<string>()
  return notifications.filter((notification) => {
    if (notification.reference === '') return true
    const key = JSON.stringify(notification)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
