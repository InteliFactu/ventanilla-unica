import type { StaPadronCertificateType } from './StaPadronCertificateType'

/** What `caceres certificado-padron` would request (plan) or did request (confirmed). */
export type StaPadronCertificateResult = {
  readonly host: string
  readonly confirmed: boolean
  readonly type: StaPadronCertificateType
  readonly button: string
  readonly code: string
  readonly holder?: string | undefined
  readonly document?: string | undefined
  readonly address?: string | undefined
  /** True only for the collective certificate, which names the people registered at the same address. */
  readonly listsPeopleAtSameAddress: boolean
  readonly cohabitantsOnRecord: number
  readonly request: string
  readonly pdfPath?: string | undefined
  /** Why the issued PDF could not be saved. */
  readonly saveError?: string | undefined
  readonly bytes?: number | undefined
  readonly notes: readonly string[]
}
