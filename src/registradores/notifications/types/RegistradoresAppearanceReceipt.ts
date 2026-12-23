import type { RegistradoresNotification } from './RegistradoresNotification'
import type { RegistradoresNotificationFiles } from './RegistradoresNotificationFiles'

/** The notification as the sede shows it after the acceptance, and what was saved. */
export type RegistradoresAppearanceReceipt = {
  readonly notification: RegistradoresNotification
  readonly download?: RegistradoresNotificationFiles | undefined
}
