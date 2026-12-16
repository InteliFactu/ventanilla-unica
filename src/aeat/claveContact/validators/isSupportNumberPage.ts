import { hasInput } from './hasInput'

/** Whether a page is RecogidaDatoContrasteh, which asks for the DNI support number. */
export const isSupportNumberPage = (html: string): boolean =>
  hasInput(html, 'NUMSOPORTE')
