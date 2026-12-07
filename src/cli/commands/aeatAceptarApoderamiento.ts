import { acceptAeatPower } from '../../aeat/powers/acceptAeatPower'
import { isConfirmed } from '../../write/isConfirmed'
import type { Command } from '../types/Command'

/** `ventanilla-unica aeat aceptar-apoderamiento --nif <NIF> --id <ref> [--confirmar si]`: accept one received power. */
export const aeatAceptarApoderamiento: Command = {
  portal: 'aeat',
  action: 'aceptar-apoderamiento',
  description:
    'Accept, as the apoderado, ONE power received in the Registro de apoderamientos, by its reference (--id); without --confirmar si it only shows the power it would accept (--nif)',
  options: ['nif', 'id'],
  effect: 'write',
  nifFromCertificate: true,
  required: ['id'],
  run: async (client, options) => {
    const nif = options['nif']
    if (!nif) throw new Error('--nif is required')
    const id = options['id']
    if (!id || !/^\d+$/.test(id))
      throw new Error('--id is required and must be the power reference')
    return acceptAeatPower(client, nif, id, isConfirmed(options))
  },
}
