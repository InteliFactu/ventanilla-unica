import type { SelfAssessmentReceipt } from './SelfAssessmentReceipt'

/** A proven filing's receipt: its CSV when the form gave one, and where the PDF was saved, or `saveError`. */
export type SavedReceipt = SelfAssessmentReceipt & {
  readonly csv?: string | undefined
  readonly pdfPath?: string | undefined
}
