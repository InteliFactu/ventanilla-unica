import { X509Certificate } from 'node:crypto'

import { subjectHolderNif } from './parsers/subjectHolderNif'
import type { CertificateIdentity } from './types/CertificateIdentity'

/** The NIF the identity's certificate acts for, when its subject names one. */
export const certificateHolderNif = (
  identity: CertificateIdentity,
): string | undefined =>
  subjectHolderNif(new X509Certificate(identity.cert).subject)
