import type { HttpClient } from '../../../http/types/HttpClient'
import { claveModificationUrl } from '../claveModificationUrl'

/** GET "Modificar el teléfono con certificado", which opens the AEAT session and answers a loader page. */
export const fetchClaveEntry = async (client: HttpClient): Promise<void> => {
  const response = await client.request(claveModificationUrl)
  if (response.status !== 200)
    throw new Error(
      `AEAT: the Cl@ve modification page answered HTTP ${String(response.status)}; the certificate is not accepted for this service`,
    )
}
