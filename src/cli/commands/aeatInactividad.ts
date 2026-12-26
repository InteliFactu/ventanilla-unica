import { declareInactivity } from '../../aeat/inactivity/declareInactivity'
import { isConfirmed } from '../../write/isConfirmed'
import type { Command } from '../types/Command'

export const aeatInactividad: Command = {
  portal: 'aeat',
  action: 'inactividad',
  description:
    'File a modelo 036 with casillas 140-141 for a legal entity or ESPJ that stops all its activities without dissolving (--fecha, the effective date). The AEAT ends its obligations except the Impuesto sobre Sociedades and the IVA returns, and asks for proof of the date when it is over a month old. Without --confirmar si it plans offline; --validar si fills the 036 and presses Validar at the AEAT, filing nothing; confirmed, it signs and files it, and saves its PDF in --out',
  options: ['nif', 'out', 'fecha', 'lugar', 'firmado', 'calidad', 'validar'],
  effect: 'write',
  nifFromCertificate: true,
  required: ['fecha', 'firmado', 'lugar'],
  run: async (client, options): Promise<unknown> => {
    const nif = options['nif']
    if (!nif) throw new Error('--nif is required')
    return declareInactivity(client, {
      nif: nif.toUpperCase(),
      fecha: options['fecha'] ?? '',
      lugar: options['lugar'] ?? '',
      firmado: options['firmado'] ?? '',
      calidad: options['calidad'] ?? 'Representante',
      validate: options['validar'] === 'si',
      confirm: isConfirmed(options),
      out: options['out'],
    })
  },
}
