import type { HttpClient } from '../../http/types/HttpClient'
import { fetchRayuelaPage } from '../session/fetchers/fetchRayuelaPage'
import { RAYUELA_ALL_TERMS } from '../session/RAYUELA_ALL_TERMS'
import { parseRayuelaAbsences } from './parsers/parseRayuelaAbsences'
import type { RayuelaAbsence } from './types/RayuelaAbsence'
/** Read the absences of every term, justified or not. */
export const listRayuelaAbsences = async (
  client: HttpClient,
  child?: string,
): Promise<RayuelaAbsence[]> =>
  parseRayuelaAbsences(
    await fetchRayuelaPage(client, 'RegFalAsi', child, {
      ...RAYUELA_ALL_TERMS,
      ESTADO: 'T',
    }),
  )
