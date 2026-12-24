import { writeNewFile } from '../../write/writeNewFile'
import type { DraftFileHeader } from './types/DraftFileHeader'

/** Keep the form's raw answers to the filing as `aeat-<modelo>-<ejercicio><periodo>-presentacion.txt` under `outDir`. */
export const writePresentationAnswers = async (
  outDir: string,
  header: DraftFileHeader,
  answers: readonly string[],
): Promise<string> =>
  writeNewFile(
    outDir,
    `aeat-${header.modelo}-${header.ejercicio}${header.periodo}-presentacion.txt`,
    answers.join('\n\n'),
  )
