/** Step 1 ("Datos") of the antecedentes penales request as the sede serves it to a logged-in holder. */
export type AntecedentesPenalesForm = {
  /** The identity line the sede prints from the Policía lookup: name, NIF, birth, parents, nationality. */
  readonly holder: string
  /** The fee ("tasa") the sede charges, in euros, as the form carries it. */
  readonly tasaEuros: string
  /** Values of the "tipo de pago" select: online card payment or a prior NRC. */
  readonly paymentTypes: readonly string[]
  /** Values of the "finalidad" select. */
  readonly finalidades: readonly string[]
}
