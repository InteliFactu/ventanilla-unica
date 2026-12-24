import { htmlToText } from '../../html/htmlToText'
import type { HttpClient } from '../../http/types/HttpClient'
import { guardAct } from '../../write/guardAct'
import { registradoresHeaders } from '../session/registradoresHeaders'
import { fetchAbonadoHolder } from './fetchers/fetchAbonadoHolder'
import { readSignupPage } from './parsers/readSignupPage'
import type { AbonadoReceipt } from './types/AbonadoReceipt'
import type { PreparedAbonado } from './types/PreparedAbonado'
import { validateAbonadoPassword } from './validators/validateAbonadoPassword'

/**
 * Post the sign-up form once. Only this form: the wallet load is a separate
 * payment. The success page has not been captured, so the proof is that the sede
 * then lists the company as abonado. The form coming back is a refusal; anything
 * else leaves the outcome unknown.
 */
export const submitSignup = async (
  client: HttpClient,
  prepared: PreparedAbonado,
  captcha: string,
): Promise<AbonadoReceipt> => {
  const password = validateAbonadoPassword(
    process.env['VENTANILLA_UNICA_ABONADO_PASSWORD'],
  )
  const form = {
    ...prepared.fields,
    pass_confirmation: password,
    pass: password,
    pass_encrypt: '',
    'g-recaptcha-response': captcha,
  }
  const advice =
    'registradores: the sign-up may or may not be done; run alta-abonado without --confirmar, which refuses a company that is already abonado, before posting it again'
  const response = await guardAct(advice, async () =>
    client.request(prepared.page.action, {
      method: 'POST',
      form,
      headers: registradoresHeaders,
    }),
  )
  const { status, url } = response
  const message = htmlToText(response.text).slice(0, 600)
  if (status === 200 && readSignupPage(response.text, url) !== undefined)
    throw new Error(
      `registradores: the sede refused the sign-up and showed the form again: ${message}`,
    )
  await guardAct(advice, async () => {
    if (status !== 200) throw new Error(`the sede answered ${String(status)}`)
    if (!(await fetchAbonadoHolder(client)).isAbonated)
      throw new Error(
        `the sede does not list the company yet; it said: ${message}`,
      )
  })
  return { status, url, message }
}
