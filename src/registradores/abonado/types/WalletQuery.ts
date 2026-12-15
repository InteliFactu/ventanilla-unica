/** What `registradores cargar-cartera` needs. */
export type WalletQuery = {
  /** Whole euros to load. */
  readonly importe: number
  /** The wallet's UUID, shown in the Cartera Virtual; required only to load. */
  readonly cartera?: string | undefined
}
