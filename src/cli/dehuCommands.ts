import { dehuAgregarEmail } from './commands/dehuAgregarEmail'
import { dehuComparecer } from './commands/dehuComparecer'
import { dehuComunicaciones } from './commands/dehuComunicaciones'
import { dehuContacto } from './commands/dehuContacto'
import { dehuDocumentos } from './commands/dehuDocumentos'
import { dehuList } from './commands/dehuList'
import { dehuQuitarEmail } from './commands/dehuQuitarEmail'
import { dehuVerificarEmail } from './commands/dehuVerificarEmail'
import type { Command } from './types/Command'

/** The DEHU commands: the notification list, their documents, the communications, the appearance and the avisos contact. */
export const dehuCommands: readonly Command[] = [
  dehuList,
  dehuDocumentos,
  dehuComunicaciones,
  dehuComparecer,
  dehuContacto,
  dehuAgregarEmail,
  dehuVerificarEmail,
  dehuQuitarEmail,
]
