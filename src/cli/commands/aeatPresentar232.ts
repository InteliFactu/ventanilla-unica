import { readFile } from 'node:fs/promises'
import { present232 } from '../../aeat/model232/present232'
import { certificateHolderNif } from '../../certificate/certificateHolderNif'
import type { Command } from '../types/Command'

export const aeatPresentar232: Command = {
  portal: 'aeat',
  action: 'presentar232',
  effect: 'write',
  options: ['fichero'],
  required: ['fichero'],
  description:
    'File a modelo 232 of 2023 to 2025 (the .232 export of its AEAT web form) through OVME-SOCI: types every operation, requires "00000 No existen errores" and checks that the signature dialog signs the file itself for its declarant. Without --confirmar si it stops there; confirmed, it signs and files once and saves the receipt under --out',
  run: async (client, options, identity): Promise<unknown> => {
    if (!identity) throw new Error('Missing certificate')
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- explicit CLI input
    const file = await readFile(options['fichero'] ?? '')
    return present232(
      client,
      file,
      options,
      certificateHolderNif(identity) ?? '',
    )
  },
}
