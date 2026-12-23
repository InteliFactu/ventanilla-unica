import { parseDraftFileHeader } from '../../selfAssessmentDraft/parsers/parseDraftFileHeader'
import { identificationPageTag } from '../identificationPageTag'
import type { Return200 } from '../types/Return200'

/**
 * Read a modelo 200 presentation file (the `.200` its web form exports). Page
 * 1 has the NIF at positions 14 to 22 and the name at 23 to 102. Only 2025 is
 * accepted: each exercise has its own form, and only that one was verified.
 */
export const parse200File = (bytes: Buffer): Return200 => {
  const header = parseDraftFileHeader(bytes)
  if (header.modelo !== '200' || header.ejercicio !== '2025')
    throw new Error(
      `only the 200 of 2025 is supported, the file is a ${header.modelo} of ${header.ejercicio}`,
    )
  const text = bytes.toString('latin1').trimEnd()
  const start = text.indexOf(identificationPageTag)
  if (start < 0)
    throw new Error(
      `the file has no 200 identification page ${identificationPageTag}`,
    )
  const nif = text.slice(start + 13, start + 22).trim()
  const nombre = text.slice(start + 22, start + 102).trim()
  if (!nif || !nombre)
    throw new Error('the 200 identification page has no NIF or name')
  return { header, nif, nombre, bytes, text }
}
