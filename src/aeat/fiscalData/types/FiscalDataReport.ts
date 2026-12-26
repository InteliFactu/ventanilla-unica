import type { FiscalDataSection } from './FiscalDataSection'

/** The corporate-tax fiscal data of one entity and ejercicio, as the page shows them. */
export type FiscalDataReport = {
  readonly nif: string
  readonly ejercicio: string
  readonly sections: readonly FiscalDataSection[]
  /** Where the page was saved, when a directory was given. */
  readonly file: string | undefined
  readonly notes: readonly string[]
}
