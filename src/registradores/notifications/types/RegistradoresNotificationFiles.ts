import type { WrittenNotificationFile } from '../../../dehu/documents/types/WrittenNotificationFile'

/** What was written for one notification; `errors` names each file the sede did not give. */
export type RegistradoresNotificationFiles = {
  readonly id: string
  readonly files: readonly WrittenNotificationFile[]
  readonly errors: readonly string[]
}
