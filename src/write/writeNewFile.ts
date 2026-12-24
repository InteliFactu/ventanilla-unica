import { mkdir, writeFile } from 'node:fs/promises'
import { join, parse } from 'node:path'

/**
 * Write a private file under `outDir` and return its path. A name already
 * taken gets `-2`, `-3`...: a second filing of the same period must neither
 * replace the first receipt nor lose its own.
 */
export const writeNewFile = async (
  outDir: string,
  name: string,
  content: Buffer | string,
): Promise<string> => {
  const maxCopies = 1000
  const { name: stem, ext } = parse(name)
  // outDir is the holder's own --out choice, not attacker input.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  await mkdir(outDir, { recursive: true, mode: 0o700 })
  for (let copy = 1; copy <= maxCopies; copy += 1) {
    const path = join(
      outDir,
      copy === 1 ? name : `${stem}-${String(copy)}${ext}`,
    )
    try {
      // eslint-disable-next-line security/detect-non-literal-fs-filename
      await writeFile(path, content, { mode: 0o600, flag: 'wx' })
      return path
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error
    }
  }
  throw new Error(
    `${outDir} already holds ${String(maxCopies)} copies of ${name}`,
  )
}
