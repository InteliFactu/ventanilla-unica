/** The fields of the type 1 record the baja page echoes, as far as they are decoded. */
export type WithdrawalHeader = {
  readonly modelo: string
  readonly ejercicio: string
  readonly nif: string
  readonly justificante: string
  /** Only decoded for the modelo 349 layout. */
  readonly registros?: number | undefined
  readonly importe?: string | undefined
}
