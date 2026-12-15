import type { FormFieldPair } from '../../census/types/FormFieldPair'
import type { WithdrawalHeader } from './WithdrawalHeader'

/** The "Baja de declaración por Sustitución" confirmation page, parsed. */
export type WithdrawalPage = {
  readonly expediente: string
  readonly estado: string
  readonly periodo: string
  readonly signerNif: string
  readonly signerNombre: string
  readonly header: WithdrawalHeader
  /** The hidden fields of the signing form, in document order. */
  readonly fields: readonly FormFieldPair[]
}
