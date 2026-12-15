import type { HttpClient } from '../../../http/types/HttpClient'

/** The fake sede client and its request spy. */
export type FakeWithdrawal = {
  readonly client: HttpClient
  readonly request: HttpClient['request']
}
