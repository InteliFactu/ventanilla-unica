export type WithdrawalReceipt = {
  readonly estadoBefore: string
  readonly estadoAfter: string | undefined
  readonly csv?: string | undefined
  readonly responsePath?: string | undefined
  readonly justificantePath?: string | undefined
  readonly saveError?: string | undefined
}
