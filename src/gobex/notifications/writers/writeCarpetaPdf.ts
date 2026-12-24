import { join, resolve, sep } from 'node:path'

import { writeNewFile } from '../../../write/writeNewFile'

/** Write one Carpeta Ciudadana PDF as `fileName` under `outDir` and return its path. */
export const writeCarpetaPdf = async (
  outDir: string,
  fileName: string,
  pdf: Buffer,
): Promise<string> => {
  if (!resolve(join(outDir, fileName)).startsWith(resolve(outDir) + sep))
    throw new Error(`refused to write ${fileName} outside ${outDir}`)
  return writeNewFile(outDir, fileName, pdf)
}
