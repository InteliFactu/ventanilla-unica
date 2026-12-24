import { writeNewFile } from '../../write/writeNewFile'

/** Write a downloaded report as `tgss-<kind>-<label>.pdf` under `outDir`, never over an earlier one. */
export const writeProsaPdf = async (
  outDir: string,
  kind: string,
  label: string,
  pdf: Buffer,
): Promise<string> =>
  writeNewFile(
    outDir,
    `tgss-${kind}-${label.replaceAll(/[^\w-]+/g, '_')}.pdf`,
    pdf,
  )
