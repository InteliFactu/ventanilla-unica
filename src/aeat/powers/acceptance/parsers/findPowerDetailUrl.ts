import { htmlToText } from '../../../../html/htmlToText'
import { readAttribute } from '../../../../html/readAttribute'
import { unescapeHtml } from '../../../../html/unescapeHtml'

/** The `ApoderamientoDetalle` link of the list row whose reference is `id`; undefined when the list has no such row. */
export const findPowerDetailUrl = (
  html: string,
  id: string,
): string | undefined => {
  for (const [, tag = '', inner = ''] of html.matchAll(
    /(<a\b[^>]*>)([\s\S]*?)<\/a>/gi,
  )) {
    const href = readAttribute(tag, 'href')
    if (href?.includes('ApoderamientoDetalle') && htmlToText(inner) === id)
      return unescapeHtml(href)
  }
  return undefined
}
