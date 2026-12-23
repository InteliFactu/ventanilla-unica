import { readFile } from 'node:fs/promises'
import { present200 } from '../../aeat/model200/present200'
import { certificateHolderNif } from '../../certificate/certificateHolderNif'
import type { Command } from '../types/Command'

export const aeatPresentar200: Command = {
  portal: 'aeat',
  action: 'presentar200',
  effect: 'write',
  options: ['fichero'],
  required: ['fichero'],
  description:
    'File a zero-result modelo 200 of 2025, ordinary or rectifying (the .200 export of its AEAT web form): imports it into the presentation form, requires Validar without errors and checks that the signature dialog signs the file itself for its declarant. Without --confirmar si it stops there and, with --out, saves the draft PDF; confirmed, it signs and files once and saves the receipt under --out',
  run: async (client, options, identity): Promise<unknown> => {
    if (!identity) throw new Error('Missing certificate')
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- explicit CLI input
    const file = await readFile(options['fichero'] ?? '')
    return present200(
      client,
      file,
      options,
      certificateHolderNif(identity) ?? '',
    )
  },
}
