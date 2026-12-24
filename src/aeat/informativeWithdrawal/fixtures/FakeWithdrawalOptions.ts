export type FakeWithdrawalOptions = {
  readonly pageHtml?: string
  readonly detailHtml?: string
  readonly answer?: string
  readonly answerStatus?: number
  /** The detail page once the baja has been posted; `detailHtml` when absent. */
  readonly detailAfter?: string
  readonly estados?: readonly string[]
}
