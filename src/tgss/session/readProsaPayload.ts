import { readAttribute } from '../../html/readAttribute'
import { describeResponse } from '../../http/describeResponse'
import type { HttpResponse } from '../../http/types/HttpResponse'
import type { ProsaPayload } from '../prosa/types/ProsaPayload'

/** Pull the rotating ticket and the ProsaXMLData payload out of a Prosa page. */
export const readProsaPayload = (response: HttpResponse): ProsaPayload => {
  const html = response.text
  const ticketTag = /<[^>]*\bid="ARQ\.SPM\.TICKET"[^>]*>/.exec(html)?.[0]
  const ticket = ticketTag ? readAttribute(ticketTag, 'value') : undefined
  const xml = /<script id="xml"[^>]*>([\s\S]*?)<\/script>/
    .exec(html)?.[1]
    ?.trim()
  if (!ticket || !xml)
    throw new Error(
      `TGSS: no Prosa ticket or XML payload in the response (${describeResponse(response)})`,
    )
  return { ticket, xml }
}
