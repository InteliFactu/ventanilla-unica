import type { StaPadronCertificateType } from './types/StaPadronCertificateType'

/** The `EPOB_VC_*` code each certificate button sends, read off the page on 2026-12-13. */
export const staPadronCertificateCodes: Readonly<
  Record<StaPadronCertificateType, string>
> = {
  individual: 'EPOB_VC_0010',
  historico: 'EPOB_VC_0030',
  colectivo: 'EPOB_VC_0210',
}
