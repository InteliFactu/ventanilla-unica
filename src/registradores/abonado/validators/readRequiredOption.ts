import type { CliOptions } from '../../../cli/types/CliOptions'

/** A required text option, trimmed. */
export const readRequiredOption = (
  options: CliOptions,
  name: string,
): string => {
  const value = options[name]?.trim() ?? ''
  if (value === '') throw new Error(`--${name} is required`)
  return value
}
