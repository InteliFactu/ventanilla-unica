import type { HttpClient } from '../../http/types/HttpClient'
import { keepAfterAct } from '../../write/keepAfterAct'
import { downloadCarpetaNotification } from './downloadCarpetaNotification'
import { findCarpetaNotification } from './fetchers/findCarpetaNotification'
import type { CarpetaAcceptance } from './types/CarpetaAcceptance'

/** The files of a notification this run has just accepted, from a fresh search. A failure is only reported: the deadlines already run. */
export const downloadAcceptedNotification = async (
  client: HttpClient,
  id: string,
  outDir: string,
): Promise<Pick<CarpetaAcceptance, 'receipt' | 'notes'>> => {
  const receipt = await keepAfterAct(async () =>
    downloadCarpetaNotification(
      client,
      await findCarpetaNotification(client, id),
      outDir,
    ),
  )
  const notes = receipt.saveError
    ? [
        `Notification ${id} is accepted and its deadlines run; get its PDF with \`junta carpeta-descargar --id ${id} --out <dir>\`.`,
      ]
    : []
  return { receipt, notes }
}
