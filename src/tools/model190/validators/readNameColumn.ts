import { plainUpperText } from '../../boeFixedWidth/mappers/plainUpperText'
import { requireColumn } from './requireColumn'

/** A mandatory name as the BOE file writes it; refuses one with no letter or digit left. */
export const readNameColumn = (
  row: Readonly<Record<string, string>>,
  column: string,
): string => {
  const value = requireColumn(row, column)
  const text = plainUpperText(value)
  if (text === '')
    throw new Error(`modelo 190: ${column} "${value}" has no letters`)
  return text
}
