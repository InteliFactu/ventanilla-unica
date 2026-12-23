import type { RegistradoresActingUser } from '../types/RegistradoresActingUser'

/**
 * Who to act as: the user named by `wanted` (name or id), else the first with
 * pending notifications, else the first subscriber account. The notifications
 * of a filing made as a subscriber are visible only when acting as it.
 */
export const selectActingUser = (
  users: readonly RegistradoresActingUser[],
  wanted?: string,
): RegistradoresActingUser | undefined => {
  if (wanted === undefined)
    return (
      users.find((user) => user.notificacionesPendientes > 0) ??
      users.find((user) => user.tipo === 'ABONADO')
    )
  const found = users.find(
    (user) =>
      user.id === wanted || user.nombre.toLowerCase() === wanted.toLowerCase(),
  )
  if (!found)
    throw new Error(
      `--usuario ${wanted} is not one of the users of this certificate: ${users.map((user) => user.nombre).join(', ')}`,
    )
  return found
}
