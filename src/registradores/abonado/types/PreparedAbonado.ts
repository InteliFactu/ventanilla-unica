import type { AbonadoHolder } from './AbonadoHolder'
import type { AbonadoSociedad } from './AbonadoSociedad'
import type { SignupPage } from './SignupPage'

/** Everything the sign-up needs, read without submitting it. */
export type PreparedAbonado = {
  readonly holder: AbonadoHolder
  readonly sociedad: AbonadoSociedad
  readonly page: SignupPage
  /** The form fields the sign-up would post, the password and the captcha left out. */
  readonly fields: Readonly<Record<string, string>>
}
