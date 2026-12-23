/** The receipt PDF of a filed form, and its CSV when the form gave one. */
export type ReceiptPdf = {
  readonly pdf: Buffer
  readonly csv: string
}
