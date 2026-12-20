import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

/** Keep the raw answer to a signed request as `aeat-aplazamiento-<deuda>.html` under `outDir`. */
export const writeDeferralAnswer = async (
  outDir: string,
  deuda: string,
  html: string,
): Promise<string> => {
  const filePath = join(outDir, `aeat-aplazamiento-${deuda}.html`)
  // outDir is the holder's own --out choice, not attacker input.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  await mkdir(outDir, { recursive: true })
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  await writeFile(filePath, html)
  return filePath
}
