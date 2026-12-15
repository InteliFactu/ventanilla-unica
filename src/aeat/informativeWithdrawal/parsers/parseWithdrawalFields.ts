import { readAttribute } from '../../../html/readAttribute'
import { unescapeHtml } from '../../../html/unescapeHtml'
import type { FormFieldPair } from '../../census/types/FormFieldPair'

/**
 * The hidden inputs of the signing form, the last `datos_envio` of the page
 * (the page declares two with that id and the button sits in the second).
 * The sede submits them as they are, so none is filtered or trimmed.
 */
export const parseWithdrawalFields = (
  html: string,
): readonly FormFieldPair[] => {
  const start = html.lastIndexOf("<form id='datos_envio'")
  const end = html.indexOf('</form>', start)
  if (start < 0 || end < 0)
    throw new Error('AEAT: the baja page has no signing form; nothing is done')
  const pairs: FormFieldPair[] = []
  for (const [tag] of html.slice(start, end).matchAll(/<input[^>]*>/gi)) {
    const name = readAttribute(tag, 'name')
    if (!name || readAttribute(tag, 'type')?.toLowerCase() !== 'hidden')
      continue
    pairs.push([name, unescapeHtml(readAttribute(tag, 'value') ?? '')])
  }
  return pairs
}
