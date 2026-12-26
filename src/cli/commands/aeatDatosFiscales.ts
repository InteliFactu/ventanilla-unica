import { readAeatFiscalData } from '../../aeat/fiscalData/readAeatFiscalData'
import { actAsAeatHolder } from '../../aeat/session/actAsAeatHolder'
import type { Command } from '../types/Command'

export const aeatDatosFiscales: Command = {
  portal: 'aeat',
  action: 'datos-fiscales',
  description:
    'Corporate-tax fiscal data of an entity for one ejercicio: what customers declared about it (347, SII), subsidies, and its own 190 and 390; saves the page when --out is given',
  options: ['nif', 'nombre', 'ejercicio'],
  nifFromCertificate: true,
  required: ['ejercicio'],
  run: async (client, options, identity): Promise<unknown> => {
    const nif = options['nif']
    const ejercicio = options['ejercicio']
    if (!nif) throw new Error('--nif is required')
    if (!ejercicio) throw new Error('--ejercicio is required')
    await actAsAeatHolder(client, identity, nif, options['nombre'])
    return readAeatFiscalData(client, nif, ejercicio, options['out'])
  },
}
