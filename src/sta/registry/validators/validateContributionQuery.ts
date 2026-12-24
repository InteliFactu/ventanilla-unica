import type { CliOptions } from '../../../cli/types/CliOptions'
import type { StaContributionQuery } from '../types/StaContributionQuery'
import { parseDocumentList } from './parseDocumentList'

/**
 * Check the options before any request: an AÑO/NUMERO expediente, at least
 * one PDF and no more `|`-separated descriptions than documents. A blank
 * description keeps its place, so the next ones stay with their documents.
 */
export const validateContributionQuery = (
  options: CliOptions,
): StaContributionQuery => {
  const expediente = (options['expediente'] ?? '').trim().toUpperCase()
  const documents = parseDocumentList(options['documentos'])
  const descriptions = (options['descripciones'] ?? '')
    .split('|')
    .map((text) => text.trim())
  const comment = options['informacion']?.trim() || undefined
  const problems = [
    /^\d{4}\/\w+$/.test(expediente)
      ? ''
      : '--expediente must be the AÑO/NUMERO of an open file, e.g. 2099/00002D',
    documents.length === 0
      ? '--documentos is required: one or more PDFs, comma-separated'
      : '',
    descriptions.slice(documents.length).some(Boolean)
      ? '--descripciones has more entries than --documentos'
      : '',
  ].filter(Boolean)
  if (problems.length > 0) throw new Error(problems.join('; '))
  return { expediente, documents, descriptions, comment }
}
