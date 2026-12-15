import { unescapeHtml } from '../../../html/unescapeHtml'

/**
 * The URL of "Baja de declaración por Sustitución" on an expediente detail
 * page. The link is `javascript:enlaceConPost("<url>")`, which the sede turns
 * into a POST of that URL without a body; undefined when the page offers no
 * such service (the declaration is not in force).
 */
export const parseWithdrawalLink = (html: string): string | undefined => {
  const link =
    /enlaceConPost\("(https:\/\/[^"]*\/DDII-INTE\/BajaDeclaracionO\?[^"]*)"\)[^>]*>\s*Baja de declaraci/i.exec(
      html,
    )?.[1]
  return link === undefined ? undefined : unescapeHtml(link)
}
