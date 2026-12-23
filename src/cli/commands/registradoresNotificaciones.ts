import { listRegistradoresNotifications } from '../../registradores/notifications/listRegistradoresNotifications'
import type { Command } from '../types/Command'

/** `ventanilla-unica registradores notificaciones`: the sede's notifications, opening none. */
export const registradoresNotificaciones: Command = {
  portal: 'registradores',
  action: 'notificaciones',
  description:
    'List the notifications and communications of the registries at sede.registradores.org without opening any, with the kind of each resolution (full, partial or defective). --usuario picks the user to act as (default: one with pending notifications); with --out it saves the documents of those already accepted and of communications',
  options: ['usuario', 'id'],
  run: async (client, options): Promise<unknown> =>
    listRegistradoresNotifications(client, {
      user: options['usuario'],
      ids: options['id']
        ?.split(',')
        .map((id) => id.trim())
        .filter((id) => id !== ''),
      outDir: options['out'],
    }),
}
