import { htmlToText } from '../../../html/htmlToText'

/**
 * Red.es's answer to the request, as plain text. The portal renders it inside
 * the page body with no stable container, so the text is searched for the
 * success sentence and otherwise for its error boxes. A page with neither
 * proves nothing.
 */
export const readRequestOutcome = (html: string): string => {
  const text = htmlToText(html)
  const success = /(?:La|El) [^.]*realizad[oa] con [eé]xito[^.]*\.?/i.exec(text)
  if (success && !/\bno\b/i.test(success[0])) return success[0].trim()
  const error =
    /class="[^"]*(?:error|alert)[^"]*"[^>]*>([\s\S]*?)<\/(?:div|span|li|ul)>/i.exec(
      html,
    )
  const detail = htmlToText(error?.[1] ?? '')
  if (detail) throw new Error(`nic.es refused the email change: ${detail}`)
  throw new Error(
    `nic.es: the email change may or may not have been filed; check with the registry before trying again. The answer was: ${text.slice(0, 300)}`,
  )
}
