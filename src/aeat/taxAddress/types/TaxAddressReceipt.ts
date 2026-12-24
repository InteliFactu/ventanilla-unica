/** What the 036 prints after presentation: its visible labels and any document links. */
export type TaxAddressReceipt = {
  readonly labels: readonly string[]
  readonly urls: readonly string[]
  /** Where `--out` saved the filed 036. */
  readonly pdfPath?: string
  /** Why the filed 036 could not be saved; the filing itself is done. */
  readonly saveError?: string
}
