import type { Record232 } from './Record232'

/** A modelo 232 export file of the AEAT web form (2023 to 2025), read back. */
export type Return232 = {
  readonly nif: string
  readonly nombre: string
  readonly ejercicio: string
  readonly periodo: string
  /** Period start and end as `ddmmyyyy`. */
  readonly inicio: string
  readonly fin: string
  readonly cnae: string
  readonly records: readonly Record232[]
  /** The whole file: the form signs exactly this text. */
  readonly text: string
}
