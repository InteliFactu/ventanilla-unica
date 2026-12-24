import type { DeadlineEntry } from './DeadlineEntry'

/** The answer of `ventanilla-unica calendario fiscal`. */
export type FiscalCalendar = {
  readonly ejercicio: number
  /** What the answer covers, when the year is only partly verified. */
  readonly cobertura?: string
  /** How a deadline on a non-working day moves; the dates already include it. */
  readonly aplazamiento: string
  readonly fuentes: readonly string[]
  readonly plazos: readonly DeadlineEntry[]
}
