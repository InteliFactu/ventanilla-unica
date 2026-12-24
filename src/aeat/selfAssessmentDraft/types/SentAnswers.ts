/** The form's raw answers to the filing click, and what failed after it, if anything did. */
export type SentAnswers = {
  readonly answers: readonly string[]
  readonly problem?: string | undefined
}
