import type { RegistradoresNotification } from './RegistradoresNotification'
import type { RegistradoresNotificationFiles } from './RegistradoresNotificationFiles'

/** The answer of `registradores notificaciones`. */
export type RegistradoresNotificationsResult = {
  readonly actingAs?: string | undefined
  /** Every user the certificate can act as, so pending ones elsewhere are not missed. */
  readonly users: readonly {
    readonly name: string
    readonly kind: string
    readonly pending: number
  }[]
  readonly notifications: readonly RegistradoresNotification[]
  readonly downloads?: readonly RegistradoresNotificationFiles[] | undefined
}
