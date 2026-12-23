import type { RegistradoresActingUser } from './RegistradoresActingUser'

/** An open notifications session: who can be chosen and who was. */
export type RegistradoresNotificationsSession = {
  readonly users: readonly RegistradoresActingUser[]
  readonly actingAs?: RegistradoresActingUser | undefined
}
