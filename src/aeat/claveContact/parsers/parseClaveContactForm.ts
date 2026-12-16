import type { ClaveContact } from '../types/ClaveContact'
import { readInputValue } from './readInputValue'
import { readSelectedValue } from './readSelectedValue'

/**
 * Read the prefilled "Modificación en Cl@ve" form (Pi24a01h). The holder's
 * NIF, name and registry state sit in hidden `_E` fields; the current mobile
 * and e-mail are the values of the visible inputs. `TIPO_MOVIL` is `X` for a
 * foreign mobile and a blank for a Spanish one.
 */
export const parseClaveContactForm = (html: string): ClaveContact => ({
  nif: readInputValue(html, 'NIF') ?? '',
  name: readInputValue(html, 'NOMBRE'),
  state: readInputValue(html, 'ESTADO_E'),
  foreignMobile: readSelectedValue(html, 'TIPO_MOVIL') === 'X',
  prefix: readInputValue(html, 'PREFIJO'),
  mobile: readInputValue(html, 'TELEFONO'),
  email: readInputValue(html, 'CORREOELECT'),
})
