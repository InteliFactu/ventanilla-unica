import type { TaxAddressKind } from '../types/TaxAddressKind'

/** Which address `--domicilio` names; the fiscal one when it is omitted. */
export const parseTaxAddressKind = (
  value: string | undefined,
): TaxAddressKind => {
  if (value === undefined || value === 'fiscal') return 'fiscal'
  if (value === 'social') return 'social'
  throw new Error('--domicilio must be fiscal or social.')
}
