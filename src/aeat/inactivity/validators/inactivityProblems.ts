import { isSpanishDate } from '../../../dates/isSpanishDate'
import { isExactNif } from '../../../tools/nif/validators/isExactNif'
import { m036Calidades } from '../../taxAddress/m036Calidades'
import { isLegalEntityNif } from '../../taxAddress/validators/isLegalEntityNif'
import type { InactivityRequest } from '../types/InactivityRequest'

/** Every reason the inactividad options cannot be filed as given; empty means valid. */
export const inactivityProblems = (
  request: InactivityRequest,
): readonly string[] => {
  const checks: readonly (readonly [boolean, string])[] = [
    [
      isLegalEntityNif(request.nif) && isExactNif(request.nif),
      `--nif ${request.nif} is not a valid NIF of a legal entity or ESPJ: casilla 140 is only for them.`,
    ],
    [
      isSpanishDate(request.fecha),
      '--fecha must be a calendar date DD/MM/YYYY (fecha efectiva del cese, casilla 141).',
    ],
    [request.lugar.trim() !== '', '--lugar is required.'],
    [request.firmado.trim() !== '', '--firmado is required.'],
    [
      m036Calidades.includes(request.calidad),
      `--calidad must be one of ${m036Calidades.join(', ')}.`,
    ],
  ]
  return checks.filter(([ok]) => !ok).map(([, message]) => message)
}
