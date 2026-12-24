import { parseForms } from '../../html/parsers/parseForms'
import type { HttpClient } from '../../http/types/HttpClient'
import type { HttpResponse } from '../../http/types/HttpResponse'
import { parseTableRows } from '../parsers/parseTableRows'
import { gobexTimeoutMs } from '../session/gobexTimeoutMs'
import type { Datascroller } from '../types/Datascroller'
import type { ScrollerTarget } from '../types/ScrollerTarget'

/**
 * Ask a RichFaces datascroller for page `page`, as its A4J submit does: the
 * scroller's form, `AJAXREQUEST` and the page label. The answer is an XHTML
 * fragment carrying the grid rows. A page past the end repeats the first one,
 * so an answer without rows is an error or an expired session, never the end.
 */
export const fetchScrollerPage = async (
  client: HttpClient,
  results: HttpResponse,
  scroller: Datascroller,
  { page, gridId }: ScrollerTarget,
): Promise<HttpResponse> => {
  const form = parseForms(results.text, results.url).find(
    (candidate) => candidate.fields[scroller.formId] !== undefined,
  )
  if (!form) throw new Error(`Junta: no form ${scroller.formId} to page with`)
  const reply = await client.request(form.action, {
    timeoutMs: gobexTimeoutMs,
    method: 'POST',
    form: {
      ...form.fields,
      AJAXREQUEST: '_viewRoot',
      [scroller.scrollerId]: String(page),
      ajaxSingle: scroller.scrollerId,
    },
    referer: results.url,
    headers: { 'X-Requested-With': 'XMLHttpRequest' },
  })
  if (reply.status !== 200 || parseTableRows(reply.text, gridId).length === 0)
    throw new Error(
      `Junta: page ${String(page)} of the list answered HTTP ${String(reply.status)} without its rows; the list is incomplete, try again`,
    )
  return reply
}
