import { writeNewFile } from '../../../../write/writeNewFile'

/** Write the certificate as `caceres-padron-<type>.pdf` under outDir: private, because a colectivo lists every resident, and never over an earlier one. */
export const writeStaPadronCertificatePdf = async (
  outDir: string,
  type: string,
  pdf: Buffer,
): Promise<string> => writeNewFile(outDir, `caceres-padron-${type}.pdf`, pdf)
