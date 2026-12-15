import { htmlToText } from '../../../html/htmlToText'

/** The text of the alert block (`idDivAlertas`) a sede answer carries; empty when it shows none. */
export const parseWithdrawalAlerts = (html: string): string => {
  const start = html.search(/<div id=['"]idDivAlertas['"][^>]*>/i)
  if (start < 0) return ''
  const body = html.slice(start).replace(/^<div[^>]*>/i, '')
  return htmlToText(body.slice(0, body.search(/<\/div>/i)))
}
