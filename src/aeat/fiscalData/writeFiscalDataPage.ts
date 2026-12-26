import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

/** Save the page as `aeat-datos-fiscales-<nif>-<ejercicio>-<day>.html` under outDir; the day matters because the data change. */
export const writeFiscalDataPage = async (
  outDir: string,
  nif: string,
  ejercicio: string,
  body: Buffer,
): Promise<string> => {
  const day = new Date().toLocaleDateString('sv-SE', {
    timeZone: 'Europe/Madrid',
  })
  const filePath = join(
    outDir,
    `aeat-datos-fiscales-${nif}-${ejercicio}-${day}.html`,
  )
  // outDir is the holder's own --out choice, not attacker input.
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  await mkdir(outDir, { recursive: true })
  // eslint-disable-next-line security/detect-non-literal-fs-filename
  await writeFile(filePath, body)
  return filePath
}
