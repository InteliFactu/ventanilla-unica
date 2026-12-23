import type { RegistradoresNotification } from '../types/RegistradoresNotification'

/** The notifications named by `ids`, or all of them without ids; an identifier that is not listed throws. */
export const selectNotificationsById = (
  notifications: readonly RegistradoresNotification[],
  ids: readonly string[] | undefined,
): readonly RegistradoresNotification[] => {
  if (ids === undefined) return notifications
  const missing = ids.filter(
    (id) => !notifications.some((item) => item.id === id),
  )
  if (missing.length > 0)
    throw new Error(
      `registradores: not among the notifications of the acting user: ${missing.join(', ')}`,
    )
  return notifications.filter((item) => ids.includes(item.id))
}
