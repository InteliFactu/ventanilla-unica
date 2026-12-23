import type { RegistradoresNotification } from '../types/RegistradoresNotification'

/** The notification `id` if it can be accepted now; anything else throws with the state it is in. */
export const selectPendingNotification = (
  notifications: readonly RegistradoresNotification[],
  id: string,
): RegistradoresNotification => {
  const found = notifications.find((item) => item.id === id)
  if (!found?.canAccept)
    throw new Error(
      `registradores: ${id} is not pending for the acting user (${found ? `state ${found.state}` : 'not listed'})`,
    )
  return found
}
