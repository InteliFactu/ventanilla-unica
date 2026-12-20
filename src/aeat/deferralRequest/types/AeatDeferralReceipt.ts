/** What the form answered to the signed request, as text, and where its raw page was kept. */
export type AeatDeferralReceipt = {
  readonly text: string
  readonly answerPath?: string | undefined
}
