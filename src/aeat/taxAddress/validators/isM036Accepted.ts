import { parseM036Errors } from '../parsers/parseM036Errors'

/**
 * Whether a 036 answer says the declaration has no errors: code `00000`. An
 * answer without any code (an empty reply, another page) proves nothing.
 * shortcut: no live answer to "Validar declaración" is captured, confirm the marker with the first one.
 */
export const isM036Accepted = (text: string): boolean =>
  parseM036Errors(text).some((error) => error.code === '00000')
