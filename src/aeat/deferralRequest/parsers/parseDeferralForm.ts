import { unescapeHtml } from '../../../html/unescapeHtml'
import type { AeatDeferralForm } from '../types/AeatDeferralForm'

/**
 * Read the data screen. Its hidden inputs use single quotes; the own account
 * sits in `returnDatosDomi()` as `var iban= 'ES..'`, and the signer in the
 * `_fbNif` and `_fbNombre` globals that `MiniGeneraFirma.js` copies into
 * FIRNIF and FIRNOMBRE.
 */
export const parseDeferralForm = (html: string): AeatDeferralForm => {
  const hidden = Object.fromEntries(
    [
      ...html.matchAll(
        /<input type='hidden' id\s?='[^']+' name='([^']+)' value='([^']*)'/g,
      ),
    ].map((match) => [match[1] ?? '', match[2] ?? '']),
  )
  if (hidden['fAccion'] !== 'cclatanr')
    throw new Error('AEAT: the deferral data screen is not the expected one')
  const motivo = /<textarea[^>]*name='motivo'[^>]*>([\s\S]*?)<\/textarea>/.exec(
    html,
  )?.[1]
  return {
    hidden,
    ownIban: /var iban= '([A-Z0-9]*)'/.exec(html)?.[1] ?? '',
    signerNif: /_fbNif="([^"]*)"/.exec(html)?.[1] ?? '',
    signerName: /_fbNombre="([^"]*)"/.exec(html)?.[1] ?? '',
    motivo: unescapeHtml(motivo ?? '')
      .replaceAll(/\s+/g, ' ')
      .trim(),
  }
}
