import type { HttpClient } from '../../http/types/HttpClient'
import { dgtUrls } from '../session/dgtUrls'
import { loginWithCertificate } from '../session/loginWithCertificate'
import { fetchVehicleDetail } from './fetchers/fetchVehicleDetail'
import { parseVehicleDetailLinks } from './parsers/parseVehicleDetailLinks'
import { parseVehicleRows } from './parsers/parseVehicleRows'
import type { DgtVehicle } from './types/DgtVehicle'

/**
 * The vehicles the DGT has registered to the holder ("Mis vehiculos"); with
 * `withDetail`, each one's detail page too (frame number, ITV with the
 * odometer at the last inspection, insurer, warnings). Changes nothing.
 */
export const readVehicles = async (
  client: HttpClient,
  withDetail = false,
): Promise<readonly DgtVehicle[]> => {
  const page = await loginWithCertificate(client, dgtUrls.vehiclesPage)
  if (!page.text.includes('Mis vehículos'))
    throw new Error(
      `DGT: ${page.url} is not "Mis vehículos"; the page changed or the session is not Mi DGT`,
    )
  if (!page.text.includes('tabla-vehiculos'))
    throw new Error(
      'DGT: "Mis vehículos" carried no vehicle table; the holder may have none, but the wording of that page has not been captured',
    )
  const vehicles = parseVehicleRows(page.text)
  if (!withDetail) return vehicles
  const links = parseVehicleDetailLinks(page.text)
  const detailed: DgtVehicle[] = []
  for (const vehicle of vehicles) {
    const path = links.get(vehicle.matricula)
    detailed.push(
      path === undefined
        ? vehicle
        : { ...vehicle, detalle: await fetchVehicleDetail(client, path) },
    )
  }
  return detailed
}
