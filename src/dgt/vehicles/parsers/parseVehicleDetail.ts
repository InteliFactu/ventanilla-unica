import { htmlToText } from '../../../html/htmlToText'
import type { DgtVehicleDetail } from '../types/DgtVehicleDetail'

/** Each `h4.subtitle` label with the `<p>` after it, and the alert boxes' lines. */
export const parseVehicleDetail = (html: string): DgtVehicleDetail => {
  const campos = Object.fromEntries(
    [
      ...html.matchAll(
        /<h4 class="col subtitle">([^<]+)<\/h4>\s*<\/div>\s*<p[^>]*>([\s\S]*?)<\/p>/g,
      ),
    ].map(([, label = '', value = '']) => [
      htmlToText(label),
      htmlToText(value),
    ]),
  )
  const avisos = [
    ...html.matchAll(
      /<div class=["']alert alert-(?:warning|danger)[^>]*>[\s\S]*?<\/span>([\s\S]*?)<\/div>\s*(?=<div|$)/g,
    ),
  ].flatMap(([, body = '']) =>
    [...body.matchAll(/<(?:li|div)[^>]*>([\s\S]*?)<\/(?:li|div)>/g)].map(
      ([, line = '']) => htmlToText(line),
    ),
  )
  return { campos, avisos }
}
