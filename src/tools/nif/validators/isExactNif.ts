import { validateNif } from './validateNif'

/** True for a valid NIF already written as a form takes it: upper case, no separators. */
export const isExactNif = (value: string): boolean => {
  const { normalizado, valido } = validateNif(value)
  return valido && normalizado === value
}
