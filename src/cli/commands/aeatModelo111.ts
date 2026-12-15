import { writeFile } from 'node:fs/promises'
import { buildModel111File } from '../../tools/model111/buildModel111File'
import type { Command } from '../types/Command'

export const aeatModelo111: Command = {
  portal: 'aeat',
  action: 'modelo111',
  needsCertificate: false,
  description:
    'Write a corporate modelo 111 BOE file for NRC payment. Each income group takes count/gross/withheld (e.g. 1/100,00/15,00). For a supplement supply --complementaria previous-reference and --anterior previous-result.',
  options: [
    'nif',
    'nombre',
    'ejercicio',
    'periodo',
    'trabajo',
    'actividades',
    'complementaria',
    'anterior',
  ],
  required: [
    'nif',
    'nombre',
    'ejercicio',
    'periodo',
    'trabajo',
    'actividades',
    'out',
  ],
  run: async (_client, options): Promise<unknown> => {
    const fichero = options['out'] ?? ''
    const file = buildModel111File(options)
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- explicit CLI output
    await writeFile(fichero, file, { encoding: 'latin1', mode: 0o600 })
    return { fichero, bytes: file.length }
  },
}
