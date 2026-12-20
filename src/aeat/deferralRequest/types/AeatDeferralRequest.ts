/** One debt to defer and the proposal the holder makes for it (`aeat solicitar-aplazamiento`). */
export type AeatDeferralRequest = {
  readonly nif: string
  /** Clave de liquidación, `A` and 16 digits. */
  readonly deuda: string
  /** The amount to defer, as the form takes it: `1234,56`. */
  readonly importe: string
  readonly plazos: number
  /** First instalment, `dd-mm-aaaa`, always a 5th or a 20th. */
  readonly primerPlazo: string
}
