import type { CliOptions } from '../../../cli/types/CliOptions'
import type { AbonadoQuery } from '../types/AbonadoQuery'
import { readRequiredOption } from './readRequiredOption'
import { validateAbonadoContact } from './validateAbonadoContact'

/** Check `registradores alta-abonado` options before any request; nothing here comes from a guess. */
export const validateAbonadoQuery = (
  options: CliOptions,
  confirmed: boolean,
): AbonadoQuery => {
  const codigoPostal = readRequiredOption(options, 'codigo-postal')
  if (!/^\d{5}$/.test(codigoPostal))
    throw new Error('--codigo-postal must be five digits')
  const irpf = readRequiredOption(options, 'irpf')
  if (irpf !== 'si' && irpf !== 'no') throw new Error('--irpf takes si or no')
  const usuario = readRequiredOption(options, 'usuario')
  if (!/^[\p{L}\d _.,-]{3,15}$/u.test(usuario))
    throw new Error('--usuario must have 3 to 15 letters, digits or _ . , -')
  const captcha = options['captcha']?.trim() || undefined
  if (confirmed && captcha === undefined)
    throw new Error(
      '--captcha is required with --confirmar si: the form is guarded by a reCAPTCHA the holder solves in a browser',
    )
  return {
    ...validateAbonadoContact(options),
    direccion: readRequiredOption(options, 'direccion'),
    codigoPostal,
    municipio: readRequiredOption(options, 'municipio'),
    cargo: readRequiredOption(options, 'cargo').toUpperCase(),
    irpfRetention: irpf === 'si',
    usuario,
    captcha,
    outDir: options['out'],
  }
}
