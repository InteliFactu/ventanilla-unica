import type { HttpClient } from '../../http/types/HttpClient'
import { keepAfterAct } from '../../write/keepAfterAct'
import { prepareOutDir } from '../../write/prepareOutDir'
import { fetchFilingPdf } from '../filings/fetchers/fetchFilingPdf'
import { confirmAppearance } from './confirmAppearance'
import { fetchNotifiedDocument } from './fetchers/fetchNotifiedDocument'
import { fetchSignatureScreen } from './fetchers/fetchSignatureScreen'
import { parseSignatureIdentity } from './parsers/parseSignatureIdentity'
import type { AppearanceReceipt } from './types/AppearanceReceipt'
import { writeAppearancePdf } from './writeAppearancePdf'

/**
 * Appear (comparecer) at one notification, then save the act and the acuse.
 * Refuses before the act when the screen is pre-filled for another NIF. A
 * download or save that fails after it comes back as `saveError`.
 */
export const performAppearance = async (
  client: HttpClient,
  nif: string,
  ncc: string,
  outDir?: string,
): Promise<AppearanceReceipt> => {
  const identity = parseSignatureIdentity(
    await fetchSignatureScreen(client, ncc),
  )
  if (identity.nif.toUpperCase() !== nif.toUpperCase())
    throw new Error(
      `AEAT: notification ${ncc} would be signed as ${identity.nif}, not --nif ${nif}; nothing was done`,
    )
  await prepareOutDir(outDir)
  const confirmation = await confirmAppearance(client, ncc, identity)
  if (!outDir) return { ncc, ...confirmation }
  const acto = await keepAfterAct(async () => ({
    actoPath: await writeAppearancePdf(
      outDir,
      `${ncc}-acto`,
      await fetchNotifiedDocument(client, ncc),
    ),
  }))
  const { csv } = confirmation
  if (!csv) return { ncc, ...confirmation, ...acto }
  const acuse = await keepAfterAct(async () => ({
    acusePath: await writeAppearancePdf(
      outDir,
      `${ncc}-acuse`,
      await fetchFilingPdf(client, csv),
    ),
  }))
  return { ncc, ...confirmation, ...acto, ...acuse }
}
