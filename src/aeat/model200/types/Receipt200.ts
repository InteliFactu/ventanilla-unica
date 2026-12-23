import type { SelfAssessmentReceipt } from '../../selfAssessmentDraft/types/SelfAssessmentReceipt'

/** What the form printed after filing the 200, and where the receipt was saved. */
export type Receipt200 = SelfAssessmentReceipt & {
  readonly pdfPath: string
  readonly csv: string
}
