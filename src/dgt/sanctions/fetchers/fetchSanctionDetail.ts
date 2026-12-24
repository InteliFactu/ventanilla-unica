import type { HttpClient } from '../../../http/types/HttpClient'
import { dgtUrls } from '../../session/dgtUrls'
import { parseSanctionDetail } from '../parsers/parseSanctionDetail'

/** GET one fine's detail page and read its fields; a page without any is refused. */
export const fetchSanctionDetail = async (
  client: HttpClient,
  expediente: string,
): Promise<Readonly<Record<string, string>>> => {
  const page = await client.request(
    `${dgtUrls.sanctionDetail}?numExpediente=${encodeURIComponent(expediente)}&a=`,
    { referer: dgtUrls.sanctionsPage },
  )
  const detail = parseSanctionDetail(page.text)
  if (page.status !== 200 || Object.keys(detail).length === 0)
    throw new Error(
      `DGT: the detail of expediente ${expediente} did not come back (${String(page.status)})`,
    )
  return detail
}
