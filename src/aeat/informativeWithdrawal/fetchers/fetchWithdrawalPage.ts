import type { HttpClient } from '../../../http/types/HttpClient'

/**
 * Open the baja confirmation page as the sede link does, a POST of the URL
 * without a body. It only shows the declaration and the signing form: the baja
 * happens when that form is posted back.
 */
export const fetchWithdrawalPage = async (
  client: HttpClient,
  bajaUrl: string,
): Promise<string> =>
  (await client.request(bajaUrl, { method: 'POST', form: {} })).text
