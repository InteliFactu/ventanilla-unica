import type { HttpClient } from '../../http/types/HttpClient'
import { keepAfterAct } from '../../write/keepAfterAct'
import { prepareOutDir } from '../../write/prepareOutDir'
import type { WriteResult } from '../../write/types/WriteResult'
import { writeNewFile } from '../../write/writeNewFile'
import { fetchFilingPdf } from '../filings/fetchers/fetchFilingPdf'
import { fetchSignatureDialog } from './fetchers/fetchSignatureDialog'
import { mapBulkFilingPlan } from './mappers/mapBulkFilingPlan'
import { openTgviAs } from './openTgviAs'
import { readBulkFile } from './readBulkFile'
import { runTgviValidation } from './runTgviValidation'
import { sendPresentation } from './sendPresentation'
import type { BulkFilingContext } from './types/BulkFilingContext'
import type { BulkFilingQuery } from './types/BulkFilingQuery'
import type { BulkFilingReceipt } from './types/BulkFilingReceipt'
import { checkSignedHeader } from './validators/checkSignedHeader'

/**
 * `aeat informativa`: present an informative return file through TGVI Online.
 * Unconfirmed it validates every record at the AEAT, which opens an envío but
 * presents nothing. Confirmed it refuses any failing record (the window would
 * otherwise present only the valid ones), checks the record the window will
 * register against the file, and presents with the firma básica.
 */
export const presentBulkFile = async (
  client: HttpClient,
  query: BulkFilingQuery,
  context: BulkFilingContext,
): Promise<WriteResult<BulkFilingReceipt>> => {
  const file = await readBulkFile(query.fichero)
  await openTgviAs(client, file)
  const validation = await runTgviValidation(client, file, query.periodo)
  const action = `aeat informativa ${file.modelo} ${file.ejercicio} ${file.nif}`
  const plan = mapBulkFilingPlan(file, validation)
  if (!context.confirmed)
    return {
      action,
      executed: false,
      plan,
      notes: ['Validated only; nothing is presented without --confirmar si.'],
    }
  if (validation.erroneos > 0)
    throw new Error(
      `TGVI: ${String(validation.erroneos)} records fail validation; nothing is filed`,
    )
  const dialog = await fetchSignatureDialog(client, validation.idEnvio)
  checkSignedHeader(file, dialog)
  const { outDir } = context
  await prepareOutDir(outDir)
  const csv = await sendPresentation(client, dialog)
  const saved =
    outDir === undefined
      ? {}
      : await keepAfterAct(async () => ({
          justificantePath: await writeNewFile(
            outDir,
            `aeat-${file.modelo}-${csv}.pdf`,
            await fetchFilingPdf(client, csv),
          ),
        }))
  return {
    action,
    executed: true,
    plan,
    receipt: { csv, ...saved },
    notes: [`Signed as ${dialog.nif} ${dialog.nombre}.`],
  }
}
