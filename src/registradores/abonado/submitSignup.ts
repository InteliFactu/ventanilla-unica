import { htmlToText } from '../../html/htmlToText'
import type { HttpClient } from '../../http/types/HttpClient'
import { registradoresHeaders } from '../session/registradoresHeaders'
import type { AbonadoReceipt } from './types/AbonadoReceipt'
import type { PreparedAbonado } from './types/PreparedAbonado'
import { validateAbonadoPassword } from './validators/validateAbonadoPassword'

/**
 * Post the sign-up form once. Only this form: the wallet load is a separate
 * payment. The answer's text is returned so the holder sees what the sede said.
 */
export const submitSignup = async (
  client: HttpClient,
  prepared: PreparedAbonado,
  captcha: string,
): Promise<AbonadoReceipt> => {
  const password = validateAbonadoPassword(
    process.env['VENTANILLA_UNICA_ABONADO_PASSWORD'],
  )
  const response = await client.request(prepared.page.action, {
    method: 'POST',
    form: {
      ...prepared.fields,
      pass_confirmation: password,
      pass: password,
      pass_encrypt: '',
      'g-recaptcha-response': captcha,
    },
    headers: registradoresHeaders,
  })
  return {
    status: response.status,
    url: response.url,
    message: htmlToText(response.text).slice(0, 600),
  }
}
