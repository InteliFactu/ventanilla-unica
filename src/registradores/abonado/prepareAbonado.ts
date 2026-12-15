import type { HttpClient } from '../../http/types/HttpClient'
import { fetchBillingPlace } from '../nota/fetchers/fetchBillingPlace'
import { loginWithCertificate } from '../session/loginWithCertificate'
import { fetchAbonadoHolder } from './fetchers/fetchAbonadoHolder'
import { fetchAbonadoSociedad } from './fetchers/fetchAbonadoSociedad'
import { fetchSignupPage } from './fetchers/fetchSignupPage'
import { mapSignupFields } from './mappers/mapSignupFields'
import type { AbonadoQuery } from './types/AbonadoQuery'
import type { PreparedAbonado } from './types/PreparedAbonado'

/**
 * Log in with the certificate and read everything the sign-up needs without
 * submitting it: the holder, the company, the form and the billing place.
 */
export const prepareAbonado = async (
  client: HttpClient,
  query: AbonadoQuery,
): Promise<PreparedAbonado> => {
  await loginWithCertificate(client)
  const page = await fetchSignupPage(client)
  const holder = await fetchAbonadoHolder(client)
  if (holder.isAbonated)
    throw new Error(
      `registradores: ${holder.nifSociedad} is already a usuario abonado`,
    )
  const sociedad = await fetchAbonadoSociedad(client, holder.nifSociedad)
  if (!sociedad.valid)
    throw new Error(
      `registradores: the sede does not validate ${holder.nifSociedad} as a company`,
    )
  const place = await fetchBillingPlace(
    client,
    holder.nifSociedad,
    query.municipio,
  )
  return {
    holder,
    sociedad,
    page,
    fields: mapSignupFields({ query, holder, sociedad, page, place }),
  }
}
