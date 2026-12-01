import type { HtmlForm } from '../../../../html/types/HtmlForm'
import type { HttpClient } from '../../../../http/types/HttpClient'

/**
 * Replay the detail page's `confirmar()` script: it clears `fAccion`, keeps
 * the power's `fClave` and submits the page form to `ApoderaConfirmacion`.
 * This is the apoderado's acceptance of the power.
 */
export const postPowerConfirmation = async (
  client: HttpClient,
  form: HtmlForm,
  detailUrl: string,
): Promise<string> => {
  const url = form.action.replace(/[^/]*$/, 'ApoderaConfirmacion')
  const response = await client.request(url, {
    method: 'POST',
    referer: detailUrl,
    form: { ...form.fields, fAccion: '' },
  })
  if (response.status !== 200)
    throw new Error(
      `AEAT: the apoderamiento confirmation answered HTTP ${String(response.status)}`,
    )
  return response.text
}
