import { readAttribute } from '../../../html/readAttribute'
import { unescapeHtml } from '../../../html/unescapeHtml'

/**
 * The trimmed value of the `<input name="...">` on a page, or null when the
 * input is missing or blank. The Cl@ve form pads empty hidden fields with a
 * single space.
 */
export const readInputValue = (html: string, name: string): string | null => {
  for (const [input] of html.matchAll(/<input\b[^>]*>/gi)) {
    if (readAttribute(input, 'name') !== name) continue
    const value = unescapeHtml(readAttribute(input, 'value') ?? '').trim()
    return value === '' ? null : value
  }
  return null
}
