import { formatSlashDate } from '../../gobex/formatters/formatSlashDate'
import { listJuntaCarpetaExpedientes } from '../../gobex/listJuntaCarpetaExpedientes'
import { parseSlashDate } from '../../gobex/mappers/parseSlashDate'
import type { Command } from '../types/Command'

/** `ventanilla-unica junta carpeta-expedientes [--desde d] [--hasta d]`: expedientes in the Junta's Carpeta Ciudadana. */
export const juntaCarpetaExpedientes: Command = {
  portal: 'junta',
  action: 'carpeta-expedientes',
  description:
    'List the expedientes in the Junta de Extremadura Carpeta Ciudadana started in a date range (--desde and --hasta DD/MM/AAAA, default the 365 days up to --hasta or today), swept 30 days at a time',
  options: ['desde', 'hasta'],
  run: async (client, options): Promise<unknown> => {
    const hasta = options['hasta'] ?? formatSlashDate(new Date())
    const end = parseSlashDate(hasta)
    const yearBefore = new Date(
      end.getFullYear(),
      end.getMonth(),
      end.getDate() - 365,
    )
    return listJuntaCarpetaExpedientes(client, {
      desde: options['desde'] ?? formatSlashDate(yearBefore),
      hasta,
    })
  },
}
