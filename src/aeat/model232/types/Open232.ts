import type { DraftSession } from '../../selfAssessmentDraft/types/DraftSession'
import type { PresentationCheck } from '../../selfAssessmentDraft/types/PresentationCheck'

/** A 232 form validated and stopped at its open "Diálogo Firma". */
export type Open232 = {
  readonly session: DraftSession
  readonly dialog: string
  readonly check: PresentationCheck
}
