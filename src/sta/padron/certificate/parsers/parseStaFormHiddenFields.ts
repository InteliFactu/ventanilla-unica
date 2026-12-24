import { readAttribute } from '../../../../html/readAttribute'
import { unescapeHtml } from '../../../../html/unescapeHtml'

/**
 * The hidden inputs of the STA `webAppPageForm`, which the page's own script
 * posts along with every event. Another form of the page may repeat a name, so
 * only this one is read, and a page without it throws.
 */
export const parseStaFormHiddenFields = (
  html: string,
): Readonly<Record<string, string>> => {
  const form = [...html.matchAll(/(<form\b[^>]*>)([\s\S]*?)<\/form>/gi)].find(
    ([, tag = '']) =>
      [readAttribute(tag, 'id'), readAttribute(tag, 'name')].includes(
        'webAppPageForm',
      ),
  )
  if (!form)
    throw new Error(
      'STA: the page has no webAppPageForm; nothing was requested',
    )
  const fields: Record<string, string> = {}
  for (const [input] of (form[2] ?? '').matchAll(/<input\b[^>]*>/gi)) {
    const name = readAttribute(input, 'name')
    if (name && readAttribute(input, 'type')?.toLowerCase() === 'hidden')
      fields[name] = unescapeHtml(readAttribute(input, 'value') ?? '')
  }
  return fields
}
