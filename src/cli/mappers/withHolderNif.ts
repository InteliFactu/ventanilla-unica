import { certificateHolderNif } from '../../certificate/certificateHolderNif'
import type { CertificateIdentity } from '../../certificate/types/CertificateIdentity'
import type { CliOptions } from '../types/CliOptions'
import type { Command } from '../types/Command'

/**
 * The options with `--nif` filled from the certificate when the command takes
 * its holder by default and the command line named none.
 */
export const withHolderNif = (
  command: Command,
  options: CliOptions,
  identity: CertificateIdentity | undefined,
): CliOptions => {
  if (!command.nifFromCertificate || options['nif'] || !identity) return options
  const nif = certificateHolderNif(identity)
  return nif ? { ...options, nif } : options
}
