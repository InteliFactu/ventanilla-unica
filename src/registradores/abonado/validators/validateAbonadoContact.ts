import type { CliOptions } from '../../../cli/types/CliOptions'
import { isEmailAddress } from '../../../rolece/validators/isEmailAddress'
import type { AbonadoContact } from '../types/AbonadoContact'
import { readRequiredOption } from './readRequiredOption'

/** `--correo` and `--telefono`, the contact the sede writes to. */
export const validateAbonadoContact = (options: CliOptions): AbonadoContact => {
  const correo = readRequiredOption(options, 'correo')
  if (!isEmailAddress(correo))
    throw new Error('--correo must be the contact e-mail of the account')
  const telefono = readRequiredOption(options, 'telefono').replaceAll(
    /[\s.-]/g,
    '',
  )
  if (!/^\+?\d{9,15}$/.test(telefono))
    throw new Error('--telefono must be a phone number')
  return { correo, telefono }
}
