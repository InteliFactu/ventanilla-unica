import type { HttpClient } from '../../../http/types/HttpClient'
import { registradoresHeaders } from '../../session/registradoresHeaders'
import { registradoresUrls } from '../../session/registradoresUrls'
import type { AbonadoHolder } from '../types/AbonadoHolder'

/** The holder and company the sede maps the certificate to, and whether they are abonado already. */
export const fetchAbonadoHolder = async (
  client: HttpClient,
): Promise<AbonadoHolder> => {
  const response = await client.request(registradoresUrls.userData, {
    headers: { ...registradoresHeaders, Accept: 'application/json' },
  })
  let holder: Partial<AbonadoHolder>
  try {
    holder = JSON.parse(response.text) as Partial<AbonadoHolder>
  } catch {
    throw new Error(
      `registradores: user-data-v2 did not answer JSON (HTTP ${String(response.status)})`,
    )
  }
  if (!holder.idNif || !holder.nifSociedad)
    throw new Error(
      'registradores: the certificate is not a representative of a company at the sede (no company NIF in user-data-v2)',
    )
  return {
    idNif: holder.idNif,
    nombre: holder.nombre ?? '',
    apellido1: holder.apellido1 ?? '',
    apellido2: holder.apellido2 ?? '',
    descSociedad: holder.descSociedad ?? '',
    nifSociedad: holder.nifSociedad,
    isAbonated: holder.isAbonated === true,
    mail: holder.mail,
  }
}
