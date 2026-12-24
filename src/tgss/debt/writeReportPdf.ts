import { writeNewFile } from '../../write/writeNewFile'

/**
 * Save an emitted PDF as `fileName` under the holder's chosen `--out`
 * directory, never over an earlier one. The name carries the `--nif` value, so
 * anything outside `[\w.-]` becomes `_` and the file cannot land outside
 * `outDir`.
 */
export const writeReportPdf = async (
  outDir: string,
  fileName: string,
  pdf: Buffer,
): Promise<string> =>
  writeNewFile(outDir, fileName.replaceAll(/[^\w.-]/g, '_'), pdf)
