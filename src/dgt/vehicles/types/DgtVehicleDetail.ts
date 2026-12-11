/** One vehicle's "detalle-vehiculo" page: every labelled field, plus the page's warnings. */
export type DgtVehicleDetail = {
  /** Label to value as the sede prints them, e.g. `Km última ITV` to `305886`. */
  readonly campos: Readonly<Record<string, string>>
  /** The "Avisos" and "Alertas" lines (ITV about to expire, insurance expired). */
  readonly avisos: readonly string[]
}
