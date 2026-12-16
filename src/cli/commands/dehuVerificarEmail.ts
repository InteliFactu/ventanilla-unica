import { verifyDehuContactEmail } from '../../dehu/contactEmailVerification/verifyDehuContactEmail'
import { isConfirmed } from '../../write/isConfirmed'
import type { Command } from '../types/Command'

/** `ventanilla-unica dehu verificar-email --email m --codigo c [--confirmar si]`: confirm an added DEHU contact email. */
export const dehuVerificarEmail: Command = {
  portal: 'dehu',
  action: 'verificar-email',
  description:
    'Confirm a DEHU contact email added with `dehu agregar-email` (--email) with the code DEHU mailed to it (--codigo); without --confirmar si it only checks the address is listed and unconfirmed',
  options: ['email', 'codigo'],
  effect: 'write',
  required: ['email', 'codigo'],
  run: async (client, options) => {
    const email = options['email']
    const code = options['codigo']
    if (!email) throw new Error('--email is required')
    if (!code) throw new Error('--codigo is required')
    return verifyDehuContactEmail(client, email, code, isConfirmed(options))
  },
}
