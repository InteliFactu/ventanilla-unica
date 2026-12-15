import { execFile } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

/**
 * The text of a PDF, read with the `pdftotext` binary (poppler) from a
 * private temporary directory that is removed afterwards. Undefined when the
 * binary is missing or fails: the caller then saves the PDF alone.
 */
export const extractPdfText = async (
  pdf: Buffer,
): Promise<string | undefined> => {
  const directory = await mkdtemp(join(tmpdir(), 'vu-terms-'))
  try {
    const source = join(directory, 'terms.pdf')
    const target = join(directory, 'terms.txt')
    // The paths sit inside a directory this call just created.
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    await writeFile(source, pdf)
    await promisify(execFile)('pdftotext', ['-layout', source, target])
    // eslint-disable-next-line security/detect-non-literal-fs-filename
    return await readFile(target, 'utf8')
  } catch {
    return undefined
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}
