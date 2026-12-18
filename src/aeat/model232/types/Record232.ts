/** One declared operation of a modelo 232 file, as the form takes it. */
export type Record232 = {
  readonly nif: string
  /** `F` natural person, `O` other entity. */
  readonly fj: string
  readonly nombre: string
  /** Relationship key (`A`, `G`...). */
  readonly vinculacion: string
  readonly provincia: string
  /** Operation type, two digits (`05`, `06`...). */
  readonly tipo: string
  /** `I` income, `P` payment. */
  readonly ingresoPago: string
  /** Valuation method key (`1A`...`1F`). */
  readonly metodo: string
  /** Amount as the form types it, `9500,00`. */
  readonly importe: string
}
