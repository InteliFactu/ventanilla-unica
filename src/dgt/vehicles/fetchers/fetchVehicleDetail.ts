import type { HttpClient } from '../../../http/types/HttpClient'
import { dgtUrls } from '../../session/dgtUrls'
import { parseVehicleDetail } from '../parsers/parseVehicleDetail'
import type { DgtVehicleDetail } from '../types/DgtVehicleDetail'

/** GET one signed `detalle-vehiculo` path, as the list page's link does. */
export const fetchVehicleDetail = async (
  client: HttpClient,
  path: string,
): Promise<DgtVehicleDetail> => {
  const page = await client.request(`${dgtUrls.origin}${path}`, {
    referer: dgtUrls.vehiclesPage,
  })
  return parseVehicleDetail(page.text)
}
