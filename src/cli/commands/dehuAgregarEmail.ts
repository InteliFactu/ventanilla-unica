import { addDehuContactEmail } from '../../dehu/contactEmailAddition/addDehuContactEmail'
import { isConfirmed } from '../../write/isConfirmed'
import type { Command } from '../types/Command'

/** `ventanilla-unica dehu agregar-email --email m [--confirmar si]`: have DEHU mail its notices to one more address. */
export const dehuAgregarEmail: Command = {
  portal: 'dehu',
  action: 'agregar-email',
  description:
    'Add one address (--email) to the emails DEHU mails its notices of new notifications to; without --confirmar si it only shows the resulting emails. DEHU then mails the address a code for `dehu verificar-email`',
  options: ['email'],
  effect: 'write',
  required: ['email'],
  run: async (client, options) => {
    const email = options['email']
    if (!email) throw new Error('--email is required')
    return addDehuContactEmail(client, email, isConfirmed(options))
  },
}
