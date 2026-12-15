import type { CliOptions } from '../../../cli/types/CliOptions'

export const read111Period = (options: CliOptions): string => {
  const year = options['ejercicio'] ?? ''
  const period = options['periodo'] ?? ''
  if (!/^20\d{2}$/.test(year) || !/^(?:[1-4]T|0[1-9]|1[0-2])$/.test(period))
    throw new Error('Invalid modelo 111 year or period')
  return year + period
}
