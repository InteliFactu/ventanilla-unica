import type { RegistradoresDocument } from './RegistradoresDocument'

/** The answer of a notification's `contenido`. */
export type RegistradoresDocumentsAnswer = {
  readonly documentos?: readonly RegistradoresDocument[] | undefined
}
