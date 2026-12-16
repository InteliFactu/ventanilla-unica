import { readClaveContact } from '../../aeat/claveContact/readClaveContact'
import type { Command } from '../types/Command'

/** `ventanilla-unica aeat clave-contacto --soporte <number>`: the mobile and e-mail registered in Cl@ve. */
export const aeatClaveContacto: Command = {
  portal: 'aeat',
  action: 'clave-contacto',
  description:
    'The mobile and e-mail registered in Cl@ve, from the AEAT modification form after the DNI support number check (--nif, --soporte)',
  options: ['nif', 'soporte'],
  required: ['soporte'],
  nifFromCertificate: true,
  run: async (client, options) => {
    const nif = options['nif']
    const supportNumber = options['soporte']
    if (!nif) throw new Error('--nif is required')
    if (!supportNumber) throw new Error('--soporte is required')
    return readClaveContact(client, nif, supportNumber)
  },
}
