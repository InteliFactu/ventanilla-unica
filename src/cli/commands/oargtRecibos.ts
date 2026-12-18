import { listOargtReceipts } from '../../oargt/receipts/listOargtReceipts'
import type { Command } from '../types/Command'

/** `ventanilla-unica oargt recibos [--include paid] [--importes yes]`: the OARGT (Diputación de Cáceres) receipt lists. */
export const oargtRecibos: Command = {
  portal: 'oargt',
  action: 'recibos',
  description:
    "List receipts in voluntary and enforced collection at OARGT Caceres; --include paid adds the paid ones, --importes hoy adds today's amount per enforced receipt",
  options: ['include', 'importes'],
  run: async (client, options) => {
    const include = options['include']
    if (include !== undefined && include !== 'paid')
      throw new Error('--include takes only the value paid')
    return listOargtReceipts(client, {
      includePaid: include === 'paid',
      includeAmountToday: options['importes'] !== undefined,
    })
  },
}
