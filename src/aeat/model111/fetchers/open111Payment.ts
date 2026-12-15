import type { HttpClient } from '../../../http/types/HttpClient'
import { unescapeZkDesktopId } from '../../filings/mappers/unescapeZkDesktopId'
import { aeatBaseUrl } from '../../session/aeatBaseUrl'
import { openAeatSession } from '../../session/openAeatSession'
import { findWidgetUuid } from '../../taxAddress/parsers/findWidgetUuid'
import type { Open111 } from '../types/Open111'
import type { Return111 } from '../types/Return111'
import { fill111 } from './fill111'
import { post111Events } from './post111Events'

export const open111Payment = async (
  client: HttpClient,
  data: Return111,
): Promise<Open111> => {
  await openAeatSession(client)
  const base = aeatBaseUrl + '/wlpl/OV17-M111/'
  const pageUrl = base + 'index.zul'
  const html = (await client.request(pageUrl)).text
  const desktop = /dt:'(z_[^']+)'/.exec(html)?.[1]
  const validate =
    /'zul\.wgt\.Button','(\w+)',\{[^\n]*label:'Validar declaraci/.exec(
      html,
    )?.[1]
  if (!desktop || !validate || !html.includes("label:'Presentador Empresa'"))
    throw new Error('Unexpected OV17-M111 page')
  const session = {
    client,
    baseUrl: aeatBaseUrl,
    desktopId: unescapeZkDesktopId(desktop),
    pageUrl,
    zkauUrl: base + 'zkau',
    sid: 0,
  }
  await fill111(session, html, data)
  const answer = await post111Events(session, [[validate, 'onClick', {}]])
  if (
    !answer.includes("content:'No existen errores.'") ||
    !answer.includes("value:'00000'")
  )
    throw new Error('AEAT did not validate modelo 111')
  const payment = await post111Events(session, [
    [findWidgetUuid([html], 'btnPagarModal'), 'onClick', {}],
  ])
  return { session, payment }
}
