import type { HttpClient } from '../../../http/types/HttpClient'
import { dgtUrls } from '../../session/dgtUrls'
import { parseVehicleDetail } from '../parsers/parseVehicleDetail'
import type { DgtVehicleDetail } from '../types/DgtVehicleDetail'

/** GET one signed `detalle-vehiculo` path, as the list page's link does; a page without fields is refused. */
export const fetchVehicleDetail = async (
  client: HttpClient,
  path: string,
): Promise<DgtVehicleDetail> => {
  const page = await client.request(`${dgtUrls.origin}${path}`, {
    referer: dgtUrls.vehiclesPage,
  })
  const detail = parseVehicleDetail(page.text)
  if (page.status !== 200 || Object.keys(detail.campos).length === 0)
    throw new Error(
      `DGT: a vehicle's detail page did not come back (${String(page.status)})`,
    )
  return detail
}
