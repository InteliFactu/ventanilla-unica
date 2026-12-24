import { assertPerceptorColumns } from '../validators/assertPerceptorColumns'
import { splitCsvLine } from './splitCsvLine'

/**
 * CSV text with a header line -> one record per non-blank line, keyed by
 * lower-case column name. A row of another length would shift its amounts.
 */
export const readCsvRows = (
  text: string,
): ReadonlyArray<Readonly<Record<string, string>>> => {
  const [header = '', ...lines] = text
    .replace(/^\ufeff/u, '')
    .split(/\r?\n/)
    .filter((line) => line.trim() !== '')
  const columns = splitCsvLine(header).map((column) => column.toLowerCase())
  assertPerceptorColumns(columns)
  return lines.map((line, row) => {
    const values = splitCsvLine(line)
    if (values.length !== columns.length)
      throw new Error(
        `row ${String(row + 1)}: modelo 190: ${String(values.length)} values for ${String(columns.length)} columns; put an amount with a decimal comma in double quotes`,
      )
    return Object.fromEntries(
      columns.map((column, index): [string, string] => [
        column,
        values[index] ?? '',
      ]),
    )
  })
}
