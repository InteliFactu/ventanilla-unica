import type { HttpClient } from '../../../http/types/HttpClient'
import { unescapeZkDesktopId } from '../../filings/mappers/unescapeZkDesktopId'
import { postDraftEvent } from '../../selfAssessmentDraft/fetchers/postDraftEvent'
import { pressDraftButton } from '../../selfAssessmentDraft/fetchers/pressDraftButton'
import { uploadDraftFile } from '../../selfAssessmentDraft/fetchers/uploadDraftFile'
import { parseDraftNotices } from '../../selfAssessmentDraft/parsers/parseDraftNotices'
import { parseZkButtonUuid } from '../../selfAssessmentDraft/parsers/parseZkButtonUuid'
import { aeatBaseUrl } from '../../session/aeatBaseUrl'
import { openAeatSession } from '../../session/openAeatSession'
import { findWidgetUuid } from '../../taxAddress/parsers/findWidgetUuid'
import type { Form200 } from '../types/Form200'

/**
 * Import a file into the 2025 presentation form of the 200 (FWSO-FW25) from
 * its "Datos Identificativos" window, close the import notice and press
 * Validar. Guardar and Presentar are not pressed.
 */
export const import200File = async (
  client: HttpClient,
  file: Buffer,
): Promise<Form200> => {
  await openAeatSession(client)
  const pageUrl = `${aeatBaseUrl}/wlpl/FWSO-FW25/CONT/index.zul`
  const html = (await client.request(pageUrl)).text
  const desktop = /dt:'(z_[^']+)'/.exec(html)?.[1]
  const importUuid = parseZkButtonUuid(html, 'cmd__importacion')
  if (!desktop || !importUuid) throw new Error('Unexpected FWSO-FW25 200 page')
  const session = {
    client,
    baseUrl: aeatBaseUrl,
    desktopId: unescapeZkDesktopId(desktop),
    pageUrl,
    zkauUrl: `${aeatBaseUrl}/wlpl/FWSO-FW25/soda/zkau`,
    sid: 0,
  }
  await uploadDraftFile(session, importUuid, file)
  const form = await postDraftEvent(session, {
    cmd: 'onUpload',
    uuid: importUuid,
    data: { sid: 0 },
  })
  const notice = form.indexOf("id:'winDlgAvisoImportacion'")
  const validate = parseZkButtonUuid(form, 'cmd__validar')
  if (notice < 0 || !form.includes('ha terminado con') || !validate)
    throw new Error('AEAT did not import the modelo 200 file')
  await pressDraftButton(
    session,
    findWidgetUuid([form.slice(notice)], 'btAceptar'),
  )
  const notices = parseDraftNotices(await pressDraftButton(session, validate))
  return { session, form, notices }
}
