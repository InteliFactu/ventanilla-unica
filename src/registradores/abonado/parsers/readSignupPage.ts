import { htmlToText } from '../../../html/htmlToText'
import { parseForms } from '../../../html/parsers/parseForms'
import type { SignupPage } from '../types/SignupPage'

/**
 * The sign-up form of `site/alta/alta-abonado/noidt`: its `_csrf`, the action
 * it posts to, the services it offers, the reCAPTCHA guarding it and the
 * sentence about the prepaid balance. The page is Vue-driven and holds the
 * inputs of all three requester types at once, so only these are read here.
 */
export const readSignupPage = (
  html: string,
  baseUrl: string,
): SignupPage | undefined => {
  const form = parseForms(html, baseUrl).find((candidate) =>
    candidate.action.includes('confirmacion-nuevo-usuario'),
  )
  const csrf = form?.fields['_csrf']
  if (form === undefined || csrf === undefined) return undefined
  const services = [
    ...html.matchAll(
      /name="radioServ"[^>]*attr\('value',\s*'([A-Z_]+)'[\s\S]*?class="rb-text">([^<]*)/g,
    ),
  ].map(([, value = '', label = '']) => ({
    value,
    label: htmlToText(label),
  }))
  const notice = /<p>([^<]*importe m(?:&iacute;|í)nimo[^<]*)<\/p>/.exec(
    html,
  )?.[1]
  return {
    csrf,
    action: form.action,
    services,
    captchaSiteKey: /class="g-recaptcha"[^>]*data-sitekey="([^"]+)"/.exec(
      html,
    )?.[1],
    walletNotice:
      notice === undefined
        ? undefined
        : htmlToText(notice).replaceAll('\u200B', '').trim(),
  }
}
