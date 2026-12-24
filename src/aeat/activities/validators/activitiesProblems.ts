import { isSpanishDate } from '../../../dates/isSpanishDate'
import { isExactNif } from '../../../tools/nif/validators/isExactNif'
import { m036Calidades } from '../../taxAddress/m036Calidades'
import type { ActivitiesRequest } from '../types/ActivitiesRequest'
import { activityProblems } from './activityProblems'

/** Every reason the activity options cannot be filed as given; empty means valid. */
export const activitiesProblems = (
  request: ActivitiesRequest,
): readonly string[] => {
  const checks: readonly (readonly [boolean, string])[] = [
    [
      isExactNif(request.nif),
      `--nif ${request.nif} is not a valid NIF (9 characters and a matching control character).`,
    ],
    [request.actividades.length > 0, '--actividades is required.'],
    [
      isSpanishDate(request.fecha),
      '--fecha must be a calendar date DD/MM/YYYY (fecha de alta, casilla 406).',
    ],
    [request.provincia.trim() !== '', '--provincia is required.'],
    [request.municipio.trim() !== '', '--municipio is required.'],
    [request.lugar.trim() !== '', '--lugar is required.'],
    [request.firmado.trim() !== '', '--firmado is required.'],
    [
      m036Calidades.includes(request.calidad),
      `--calidad must be one of ${m036Calidades.join(', ')}.`,
    ],
  ]
  return [
    ...checks.filter(([ok]) => !ok).map(([, message]) => message),
    ...request.actividades.flatMap(activityProblems),
  ]
}
