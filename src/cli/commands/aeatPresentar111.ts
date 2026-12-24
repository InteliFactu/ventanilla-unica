import { readFile } from 'node:fs/promises'
import { present111 } from '../../aeat/model111/present111'
import { certificateHolderNif } from '../../certificate/certificateHolderNif'
import { selectCommonName } from '../../signing/pades/selectors/selectCommonName'
import type { Command } from '../types/Command'

export const aeatPresentar111: Command = {
  portal: 'aeat',
  action: 'presentar111',
  effect: 'write',
  options: ['fichero', 'nrc'],
  required: ['fichero'],
  description:
    'Validate an aeat modelo111 file in OV17-M111. Stop at payment without an NRC or at the signature dialog with a verified NRC. Confirmation signs and files once and requires --out for the receipt.',
  run: async (client, options, identity): Promise<unknown> => {
    if (!identity) throw new Error('Missing certificate')
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- explicit CLI input
    const file = await readFile(options['fichero'] ?? '')
    return present111(client, file, options, [
      certificateHolderNif(identity) ?? '',
      selectCommonName(identity),
    ])
  },
}
