/** What the sede answered when the sign-up form was posted. */
export type AbonadoReceipt = {
  readonly status: number
  readonly url: string
  readonly message: string
}
