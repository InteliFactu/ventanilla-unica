/** The clauses of the sede's terms (section 11.7) about the Cartera virtual, as read from their text. */
export type WalletTerms = {
  readonly minimumEur?: number | undefined
  readonly loadMethods?: string | undefined
  readonly refund?: string | undefined
  readonly cancellation?: string | undefined
}
