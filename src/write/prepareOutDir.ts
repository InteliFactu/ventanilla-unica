import { constants } from 'node:fs'
import { access, mkdir } from 'node:fs/promises'

/** Create `--out` and prove it is writable before an act, whose receipt would otherwise have nowhere to go. */
export const prepareOutDir = async (
  outDir: string | undefined,
): Promise<void> => {
  if (outDir === undefined) return
  // outDir is the holder's own --out choice, not attacker input.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  await mkdir(outDir, { recursive: true, mode: 0o700 })
  await access(outDir, constants.W_OK)
}
