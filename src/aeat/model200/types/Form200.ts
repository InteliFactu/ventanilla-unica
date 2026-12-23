import type { DraftNotice } from '../../selfAssessmentDraft/types/DraftNotice'
import type { DraftSession } from '../../selfAssessmentDraft/types/DraftSession'

/** The modelo 200 form with a file imported and validated: its session, the answer that declares its widgets, and its notices. */
export type Form200 = {
  readonly session: DraftSession
  readonly form: string
  readonly notices: readonly DraftNotice[]
}
