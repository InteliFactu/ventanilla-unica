import type { HttpClient } from '../../../http/types/HttpClient'
import { unescapeZkDesktopId } from '../../filings/mappers/unescapeZkDesktopId'
import { openSignatureDialog } from '../../selfAssessmentDraft/fetchers/openSignatureDialog'
import { pressDraftButton } from '../../selfAssessmentDraft/fetchers/pressDraftButton'
import { parsePresentationCheck } from '../../selfAssessmentDraft/parsers/parsePresentationCheck'
import { parseZkButtonUuid } from '../../selfAssessmentDraft/parsers/parseZkButtonUuid'
import { aeatBaseUrl } from '../../session/aeatBaseUrl'
import { openAeatSession } from '../../session/openAeatSession'
import type { Open232 } from '../types/Open232'
import type { Return232 } from '../types/Return232'
import { verify232Dialog } from '../validators/verify232Dialog'
import { fill232 } from './fill232'

/** Fill OVME-SOCI/232, require "00000 No existen errores" and open the "Diálogo Firma", which files nothing. */
export const open232Dialog = async (
  client: HttpClient,
  data: Return232,
): Promise<Open232> => {
  await openAeatSession(client)
  const base = aeatBaseUrl + '/wlpl/OVME-SOCI/232/V1/'
  const pageUrl = base + 'index.zul'
  const html = (await client.request(pageUrl)).text
  const desktop = /dt:'(z_[^']+)'/.exec(html)?.[1]
  const validate = parseZkButtonUuid(html, 'cmd__validar')
  if (!desktop || !validate || !html.includes("id:'T2_METVAL_INFO'"))
    throw new Error('Unexpected OVME-SOCI 232 page')
  const session = {
    client,
    baseUrl: aeatBaseUrl,
    desktopId: unescapeZkDesktopId(desktop),
    pageUrl,
    zkauUrl: aeatBaseUrl + '/wlpl/OVME-SOCI/zkau',
    sid: 0,
  }
  await fill232(session, html, data)
  const answer = await pressDraftButton(session, validate)
  if (
    !answer.includes("content:'No existen errores.'") ||
    !answer.includes("value:'00000'")
  )
    throw new Error('AEAT did not validate modelo 232')
  const { dialogAnswer } = await openSignatureDialog(session, html)
  const check = parsePresentationCheck('', dialogAnswer)
  verify232Dialog(check, data)
  return { session, dialog: dialogAnswer, check }
}
