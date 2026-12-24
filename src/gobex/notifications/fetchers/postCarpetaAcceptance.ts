import type { HttpClient } from '../../../http/types/HttpClient'
import type { HttpResponse } from '../../../http/types/HttpResponse'
import { guardAct } from '../../../write/guardAct'
import { gobexTimeoutMs } from '../../session/gobexTimeoutMs'
import { selectAcceptButton } from '../selectors/selectAcceptButton'
import { selectFormWithInput } from '../selectors/selectFormWithInput'

/**
 * Accept a pending notification from its `firmarAcuseRecibo.jsf` screen: the
 * A4J submit of the confirmation panel's "Aceptar" button with every field
 * of its form. No client signature is involved; the sede signs the acuse
 * itself and answers "El documento se ha firmado correctamente". Any other
 * answer, or none, leaves the outcome unknown and the error says so.
 */
export const postCarpetaAcceptance = async (
  client: HttpClient,
  detail: HttpResponse,
): Promise<void> => {
  const button = selectAcceptButton(detail.text)
  const form = button
    ? selectFormWithInput(detail.text, detail.url, button)
    : undefined
  if (!button || !form)
    throw new Error(
      `Junta: no acceptance button at ${detail.url}; the notification screen is not the one this command knows`,
    )
  await guardAct(
    'Junta: the notification may or may not be accepted, and its deadlines may be running; check `junta carpeta-notificaciones` before trying again',
    async () => {
      const answer = await client.request(form.action, {
        timeoutMs: gobexTimeoutMs,
        method: 'POST',
        form: { ...form.fields, AJAXREQUEST: '_viewRoot', [button]: button },
        referer: detail.url,
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      })
      if (!answer.text.includes('El documento se ha firmado correctamente'))
        throw new Error(
          `the sede did not confirm the acceptance (status ${String(answer.status)})`,
        )
    },
  )
}
