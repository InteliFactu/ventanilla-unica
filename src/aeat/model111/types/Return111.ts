import type { DraftFileHeader } from '../../selfAssessmentDraft/types/DraftFileHeader'
import type { DraftFileHolder } from '../../selfAssessmentDraft/types/DraftFileHolder'

export type Return111 = DraftFileHeader &
  DraftFileHolder & {
    readonly trabajo: string
    readonly actividades: string
    readonly result: string
    readonly anterior?: string
    readonly complementaria?: string
    readonly page: string
  }
