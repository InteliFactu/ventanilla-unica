import { isSpanishDate } from '../../../dates/isSpanishDate'
import { isExactNif } from '../../../tools/nif/validators/isExactNif'
import { m036Calidades } from '../../taxAddress/m036Calidades'
import { isLegalEntityNif } from '../../taxAddress/validators/isLegalEntityNif'
import type { DeregistrationRequest } from '../types/DeregistrationRequest'
import { successorProblems } from './successorProblems'

/** Every reason the baja options cannot be filed as given; empty means valid. */
export const deregistrationProblems = (
  request: DeregistrationRequest,
): readonly string[] => {
  const checks: readonly (readonly [boolean, string])[] = [
    [
      isLegalEntityNif(request.nif),
      `--nif ${request.nif} is not a legal entity or ESPJ: only the persona jurídica 036 has been captured.`,
    ],
    [
      isExactNif(request.nif),
      `--nif ${request.nif} is not a valid NIF (9 characters and a matching control character).`,
    ],
    [
      isSpanishDate(request.fecha),
      '--fecha must be a calendar date DD/MM/YYYY (fecha efectiva de la baja, casilla 152).',
    ],
    [
      request.causa !== 'disolucion' || request.sucesores.length > 0,
      '--causa disolucion needs --sucesores (page 13): the AEAT asks who succeeds the entity.',
    ],
    // shortcut: 12 is unverified (no capture or AEAT document backs it), replace it when a capture shows the real limit.
    [
      request.sucesores.length <= 12,
      'This command types at most 12 sucesores (the limit of the 036 itself is not verified).',
    ],
    [request.lugar.trim() !== '', '--lugar is required.'],
    [request.firmado.trim() !== '', '--firmado is required.'],
    [
      m036Calidades.includes(request.calidad),
      `--calidad must be one of ${m036Calidades.join(', ')}.`,
    ],
  ]
  return [
    ...checks.filter(([ok]) => !ok).map(([, message]) => message),
    ...request.sucesores.flatMap(successorProblems),
  ]
}
