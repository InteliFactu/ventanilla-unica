import { buildModel111File } from '../../../tools/model111/buildModel111File'
import { parseDraftFileHeader } from '../../selfAssessmentDraft/parsers/parseDraftFileHeader'
import { euros111 } from '../mappers/euros111'
import type { Return111 } from '../types/Return111'
import { parse111Group } from './parse111Group'

/** Round-trip every byte so no unsupported box can disappear on the way to OV17. */
export const parse111File = (file: Buffer): Return111 => {
  const page = file.subarray(328, 1328).toString('latin1')
  const data = {
    ...parseDraftFileHeader(file),
    nif: page.slice(13, 22),
    nombre: page.slice(22, 82).trim(),
    trabajo: parse111Group(page.slice(108, 150)),
    actividades: parse111Group(page.slice(192, 234)),
    ...(page[537] === 'X'
      ? {
          complementaria: page.slice(538, 551),
          anterior: euros111(page.slice(503, 520)),
        }
      : {}),
  }
  if (buildModel111File(data) !== file.toString('latin1'))
    throw new Error('Unsupported or inconsistent modelo 111 file')
  return { ...data, result: euros111(page.slice(520, 537)), page }
}
