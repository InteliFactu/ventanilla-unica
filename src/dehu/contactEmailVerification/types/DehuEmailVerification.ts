/** What `dehu verificar-email` did, or would do without `--confirmar si`. */
export type DehuEmailVerification = {
  readonly nif: string
  readonly email: string
  /** False in plan mode: the code was not sent to DEHU. */
  readonly applied: boolean
  /** When applied, true once a fresh read shows the email confirmed. */
  readonly verified: boolean
}
