import type { AntecedentesPenalesForm } from './AntecedentesPenalesForm'

/** What `justicia antecedentes-penales` found: the request form and what completing it needs. */
export type AntecedentesPenalesPlan = AntecedentesPenalesForm & {
  readonly host: string
  readonly confirmed: false
  readonly steps: readonly string[]
  /** What the holder must supply, since the tool never invents it. */
  readonly needs: readonly string[]
  readonly notes: readonly string[]
}
