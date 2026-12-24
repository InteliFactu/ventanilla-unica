import type { HttpClient } from '../../../http/types/HttpClient'
import { aeatBaseUrl } from '../../session/aeatBaseUrl'
import { parseAgreementDetail } from '../parsers/parseAgreementDetail'
import { parseAgreementList } from '../parsers/parseAgreementList'
import type { Agreement } from '../types/Agreement'
import { agreementListingUrl } from '../urls/agreementListingUrl'
import { fetchAgreementCalendar } from './fetchAgreementCalendar'

/** Every SRAF deferral/instalment agreement on the certificate's NIF, read-only. Fails when the list or a detail cannot be read. */
export const fetchAgreements = async (
  client: HttpClient,
): Promise<readonly Agreement[]> => {
  const listing = await client.request(agreementListingUrl)
  if (listing.status !== 200)
    throw new Error(
      `AEAT: the agreement list answered HTTP ${String(listing.status)}`,
    )
  const listings = parseAgreementList(listing.text, aeatBaseUrl)
  if (listings.length === 0 && !listing.text.includes('TablaSolicitudes'))
    throw new Error(
      'AEAT: the agreement page shows no list of requests; the holder may have none, but the wording of that page has not been captured',
    )
  const agreements: Agreement[] = []
  for (const { acuerdo, detailUrl } of listings) {
    const { status, text } = await client.request(detailUrl, {
      followRedirects: false,
    })
    if (status !== 200)
      throw new Error(
        `AEAT: the detail of agreement ${acuerdo} answered HTTP ${String(status)}`,
      )
    const detail = parseAgreementDetail(text)
    const calendar = await fetchAgreementCalendar(
      client,
      text,
      acuerdo,
      detail.deudas,
    )
    agreements.push({ acuerdo, ...detail, ...calendar })
  }
  return agreements
}
