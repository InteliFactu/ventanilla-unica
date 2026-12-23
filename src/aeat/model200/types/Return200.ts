import type { DraftFileHeader } from '../../selfAssessmentDraft/types/DraftFileHeader'
import type { DraftFileHolder } from '../../selfAssessmentDraft/types/DraftFileHolder'

/** A modelo 200 presentation file: who and what it is for, and its text. */
export type Return200 = DraftFileHolder & {
  readonly header: DraftFileHeader
  readonly bytes: Buffer
  readonly text: string
}
