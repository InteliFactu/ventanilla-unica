import { writeNewFile } from '../../../write/writeNewFile'
import { redactCarpetaEvidence } from '../parsers/redactCarpetaEvidence'

/** Only the CLI-selected evidence directory is written; never persist a client key or cookie jar. */
export const writeCarpetaEvidence = async (
  directory: string,
  filename: string,
  content: string | Buffer,
): Promise<string> =>
  writeNewFile(
    directory,
    filename,
    typeof content === 'string' ? redactCarpetaEvidence(content) : content,
  )
