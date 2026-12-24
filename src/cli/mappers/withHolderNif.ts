import { certificateHolderNif } from '../../certificate/certificateHolderNif'
import type { CertificateIdentity } from '../../certificate/types/CertificateIdentity'
import type { CliOptions } from '../types/CliOptions'
import type { Command } from '../types/Command'
import { assertHolderNif } from '../validators/assertHolderNif'

/**
 * The options with `--nif` filled from the certificate when the command takes
 * its holder by default and the command line named none. A holder-only command
 * refuses a `--nif` that is not the certificate's.
 */
export const withHolderNif = (
  command: Command,
  options: CliOptions,
  identity: CertificateIdentity | undefined,
): CliOptions => {
  if (!command.nifFromCertificate || !identity) return options
  const nif = certificateHolderNif(identity)
  if (options['nif'] && !command.holderOnly) return options
  if (options['nif']) assertHolderNif(options['nif'], nif)
  return nif ? { ...options, nif } : options
}
