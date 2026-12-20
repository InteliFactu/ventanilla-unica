import type { HttpClient } from '../../../http/types/HttpClient'
import { deferralRequestUrl } from '../deferralRequestUrl'

/**
 * Open the deferral form and press its first "Aceptar", which only confirms
 * the obligado (`fAccion=cinialtanr`) and returns the data screen. Nothing is
 * registered until that screen is signed.
 */
export const fetchDeferralForm = async (
  client: HttpClient,
): Promise<string> => {
  const entryUrl = `${deferralRequestUrl}?fAccion=inialtanr`
  const entry = await client.request(entryUrl)
  const hidden = Object.fromEntries(
    [
      ...entry.text.matchAll(
        /<input type='hidden' id='[^']+' name='([^']+)' value='([^']*)'/g,
      ),
    ].map((match) => [match[1] ?? '', match[2] ?? '']),
  )
  if (hidden['fAccion'] !== 'cinialtanr')
    throw new Error(
      'AEAT: the deferral form did not open its identification step',
    )
  const screen = await client.request(deferralRequestUrl, {
    method: 'POST',
    referer: entryUrl,
    form: { ...hidden, aceptar: 'Aceptar' },
  })
  if (screen.status !== 200)
    throw new Error(
      `AEAT: the deferral form answered HTTP ${String(screen.status)}`,
    )
  return screen.text
}
