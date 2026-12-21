/** Optional inputs of `presentSelfAssessment`: where to keep the answers, the prior-payment NRC, or debt recognition with a deferral request. */
export type PresentOptions = {
  readonly outDir?: string | undefined
  readonly nrc?: string | undefined
  readonly deferral?: boolean | undefined
}
