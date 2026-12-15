import type { HttpClient } from '../../../http/types/HttpClient'
import type { DraftFileHeader } from './DraftFileHeader'
import type { DraftSession } from './DraftSession'

/** What typing a 303's prior-payment NRC into the payment window needs. */
export type NrcPayment = {
  readonly client: HttpClient
  readonly session: DraftSession
  readonly header: DraftFileHeader
  readonly paymentAnswer: string
  readonly nrc: string
}
