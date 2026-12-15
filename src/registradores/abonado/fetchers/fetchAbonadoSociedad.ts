import type { HttpClient } from '../../../http/types/HttpClient'
import { fetchSiteJson } from '../../nota/fetchers/fetchSiteJson'
import type { AbonadoSociedad } from '../types/AbonadoSociedad'

/** The census and registry check the sign-up form runs on the company NIF. */
export const fetchAbonadoSociedad = async (
  client: HttpClient,
  nif: string,
): Promise<AbonadoSociedad> => {
  const answer = (await fetchSiteJson(
    client,
    `api/validate/sociedad?identificationNumber=${encodeURIComponent(nif)}`,
  )) as Partial<AbonadoSociedad>
  return {
    name: answer.name ?? '',
    valid: answer.valid === true,
    typesAllowed: answer.typesAllowed ?? [],
    cargosAllowed: answer.cargosAllowed ?? [],
  }
}
