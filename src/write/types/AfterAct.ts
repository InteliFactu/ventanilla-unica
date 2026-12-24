/** What a step after a completed act produced, or why it failed. */
export type AfterAct<T extends object> = Partial<T> & {
  readonly saveError?: string
}
