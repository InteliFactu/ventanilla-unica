import { hasInput } from './hasInput'

/**
 * Whether a page is the whole "Modificación en Cl@ve" form: the holder, the
 * mobile and the e-mail. With one of them missing the form has changed, and
 * reading it would report a blank that the registry may not have.
 */
export const isClaveContactForm = (html: string): boolean =>
  ['NIF', 'TELEFONO', 'CORREOELECT'].every((name) => hasInput(html, name))
