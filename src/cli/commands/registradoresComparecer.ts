import { appearAtRegistradoresNotification } from '../../registradores/notifications/appearAtRegistradoresNotification'
import { isConfirmed } from '../../write/isConfirmed'
import type { Command } from '../types/Command'

/** `ventanilla-unica registradores comparecer`: accept one pending registry notification. */
export const registradoresComparecer: Command = {
  portal: 'registradores',
  action: 'comparecer',
  description:
    'Accept (comparecer) one pending notification at sede.registradores.org. Without --confirmar si it only checks that --id is pending and plans; confirmed, it accepts it, which counts as notified today and STARTS every legal deadline it carries, then saves its documents and voucher with --out',
  options: ['id', 'usuario'],
  effect: 'write',
  required: ['id'],
  run: async (client, options): Promise<unknown> => {
    const id = options['id']?.trim()
    if (!id) throw new Error('--id is required (one notification identifier)')
    return appearAtRegistradoresNotification(client, {
      id,
      user: options['usuario'],
      outDir: options['out'],
      confirm: isConfirmed(options),
    })
  },
}
