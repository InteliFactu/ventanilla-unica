/** The 036 widget ids of one address block; `catastral` only exists for the fiscal one. */
export type TaxAddressWidgets = {
  readonly casilla: string
  readonly box: string
  readonly streetType: string
  readonly numberType: string
  readonly number: string
  readonly complemento: string
  readonly catastral?: {
    readonly situation: string
    readonly reference: string
  }
}
