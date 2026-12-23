import { identificationPageTag } from '../identificationPageTag'

/**
 * Blank positions 244 to 264 of page 1, "Reservado para la A.E.A.T. (dejar en
 * blanco). Incluye Nº Referencia": the form writes its own reference there
 * before signing, so it is the one field that differs from the file.
 */
export const blankAeatReference = (text: string): string => {
  const at = text.indexOf(identificationPageTag) + 243
  return /^[\w ]{21}$/.test(text.slice(at, at + 21))
    ? text.slice(0, at) + ' '.repeat(21) + text.slice(at + 21)
    : text
}
