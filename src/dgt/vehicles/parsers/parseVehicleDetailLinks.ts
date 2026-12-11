import { unescapeHtml } from '../../../html/unescapeHtml'

/** Plate to the signed `detalle-vehiculo` path "Mis vehículos" links each row to. */
export const parseVehicleDetailLinks = (
  html: string,
): ReadonlyMap<string, string> =>
  new Map(
    [
      ...html.matchAll(
        /href="(\/es\/mi_dgt\/mis-vehiculos\/detalle-vehiculo\/\?matricula=([^&"]+)(?:&[^"]*)?)"/g,
      ),
    ].map(([, path = '', plate = '']) => [plate, unescapeHtml(path)]),
  )
