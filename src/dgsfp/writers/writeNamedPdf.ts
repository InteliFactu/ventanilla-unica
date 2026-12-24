import { basename } from 'node:path'

import { writeNewFile } from '../../write/writeNewFile'

/** Write a PDF the sede returned (base64) under `outDir`, keeping only the base name it suggested, and return the path. */
export const writeNamedPdf = async (
  outDir: string,
  suggested: string | undefined,
  fallback: string,
  base64: string,
): Promise<string> =>
  writeNewFile(
    outDir,
    basename(suggested ?? '') || fallback.replaceAll(/[/\\]/g, '-'),
    Buffer.from(base64, 'base64'),
  )
