import type { HttpClient } from '../../http/types/HttpClient'
import { guardAct } from '../../write/guardAct'
import { postPresentation } from './fetchers/postPresentation'
import type { BulkSignatureDialog } from './types/BulkSignatureDialog'

/**
 * Present the envío once and return its CSV. A `codigo` other than 0 is the
 * AEAT's refusal; an answer without `codigo`, or a 0 without CSV, says nothing
 * about the filing and is reported as unknown.
 */
export const sendPresentation = async (
  client: HttpClient,
  dialog: BulkSignatureDialog,
): Promise<string> => {
  const answer = await guardAct(
    'TGVI: the return may or may not be filed; check `aeat informativas` before presenting it again',
    async () => {
      const sent = await postPresentation(client, dialog)
      if (Number.isNaN(sent.codigo) || (sent.codigo === 0 && !sent.csv))
        throw new Error(`the answer carries no result or CSV ${sent.mensaje}`)
      return sent
    },
  )
  if (answer.codigo !== 0 || !answer.csv)
    throw new Error(
      `TGVI: presentation refused (${String(answer.codigo)}: ${answer.mensaje})`,
    )
  return answer.csv
}
