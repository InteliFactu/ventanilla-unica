import { writeNewFile } from '../../write/writeNewFile'

/** Write one comparecencia PDF as `aeat-notificacion-<ncc>-<kind>.pdf` under outDir. */
export const writeAppearancePdf = async (
  outDir: string,
  label: string,
  pdf: Buffer,
): Promise<string> =>
  writeNewFile(outDir, `aeat-notificacion-${label}.pdf`, pdf)
