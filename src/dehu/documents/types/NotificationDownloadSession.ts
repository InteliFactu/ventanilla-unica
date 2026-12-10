import type { HttpClient } from '../../../http/types/HttpClient'
import type { MonthlyCollection } from '../../api/types/MonthlyCollection'

/** The portal client and the authentication data a notification download runs under. */
export type NotificationDownloadSession = {
  readonly client: HttpClient
  readonly authData: string
  /** Where the items live; realized notifications when absent. */
  readonly collection?: MonthlyCollection | undefined
}
