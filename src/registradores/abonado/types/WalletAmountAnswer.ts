/** `client/service/amount`: the minimum on success, `message` on an error such as `E0013`. */
export type WalletAmountAnswer = {
  readonly amountMinimum?: unknown
  readonly message?: unknown
}
