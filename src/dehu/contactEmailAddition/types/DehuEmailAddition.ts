/** What `dehu agregar-email` did, or would do without `--confirmar si`. */
export type DehuEmailAddition = {
  readonly nif: string
  readonly added: string
  /** The emails in slot order, each with DEHU's own confirmation flag: as planned in plan mode, as read back from DEHU once applied. */
  readonly emails: readonly {
    readonly email: string
    readonly confirmed: boolean
  }[]
  /** False in plan mode: nothing was sent to DEHU. */
  readonly applied: boolean
  /** When applied, true once a fresh read lists the new email and every earlier channel. */
  readonly verified: boolean
  /** What the contact had before and the fresh read no longer shows; empty when nothing was lost. */
  readonly lost: readonly string[]
}
