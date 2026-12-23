import type { WriteResult } from '../../../write/types/WriteResult'
import type { RegistradoresAppearanceReceipt } from './RegistradoresAppearanceReceipt'
import type { RegistradoresNotification } from './RegistradoresNotification'

/** The answer of `registradores comparecer`: the plan's notification, then the receipt. */
export type RegistradoresAppearanceResult =
  WriteResult<RegistradoresAppearanceReceipt> & {
    readonly actingAs?: string | undefined
    readonly notification: RegistradoresNotification
  }
