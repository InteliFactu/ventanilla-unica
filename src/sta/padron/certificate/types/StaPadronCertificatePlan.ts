import type { StaPadronCertificateResult } from './StaPadronCertificateResult'

/** What the padrón page offers for one certificate type, with the page itself so a confirmed run can post its hidden fields. */
export type StaPadronCertificatePlan = Omit<
  StaPadronCertificateResult,
  'confirmed' | 'notes' | 'pdfPath' | 'bytes'
> & {
  readonly html: string
  readonly origin: string
}
