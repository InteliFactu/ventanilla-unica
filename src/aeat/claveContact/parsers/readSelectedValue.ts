import { readAttribute } from '../../../html/readAttribute'
import { unescapeHtml } from '../../../html/unescapeHtml'

/** The value of the `selected` option of `<select name="...">`, or null when none is marked. */
export const readSelectedValue = (
  html: string,
  name: string,
): string | null => {
  const select = [
    ...html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/gi),
  ].find(([, tag = '']) => readAttribute(`<select ${tag}>`, 'name') === name)
  for (const [, tag = ''] of (select?.[2] ?? '').matchAll(
    /<option\b([^>]*)>/gi,
  )) {
    if (/\bselected\b/i.test(tag))
      return unescapeHtml(readAttribute(`<option ${tag}>`, 'value') ?? '')
  }
  return null
}
