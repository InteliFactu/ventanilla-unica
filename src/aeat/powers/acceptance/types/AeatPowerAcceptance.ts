/** What `aeat aceptar-apoderamiento` planned or did for one received power. */
export type AeatPowerAcceptance = {
  readonly nif: string
  readonly id: string
  readonly procedure: string
  readonly grantor: string
  readonly applied: boolean
  /** The "Estado Actual" the received list prints for the power after the acceptance; empty when not applied. */
  readonly stateAfter: string
}
