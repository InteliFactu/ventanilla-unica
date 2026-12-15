/** What the wallet service says about a holder's wallet. */
export type WalletMinimum = {
  readonly active: boolean
  readonly minimumEur?: number | undefined
  readonly sedeAnswer: string
}
