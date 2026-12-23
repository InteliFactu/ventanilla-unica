import type { RegistradoresNotificationItem } from './RegistradoresNotificationItem'

/** One page of the sede's `notificaciones` listing. */
export type RegistradoresNotificationsPage = {
  readonly elementos?: readonly RegistradoresNotificationItem[] | undefined
  readonly metadata?: { readonly totalPaginas?: number | undefined } | undefined
}
