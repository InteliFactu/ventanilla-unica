import { writeNewFile } from '../../write/writeNewFile'

/** Write the certificate PDF under `outDir`, never over an earlier one, and return its path. */
export const writeSituationCertificatePdf = async (
  outDir: string,
  pdf: Buffer,
): Promise<string> =>
  writeNewFile(outDir, 'sepe-certificado-situacion.pdf', pdf)
