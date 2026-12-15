/** What the gateway answered when the load was started. */
export type WalletReceipt = {
  /** The hosted card page where the amount is paid; never opened or paid here. */
  readonly checkoutUrl: string
}
